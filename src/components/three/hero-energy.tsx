import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { MathUtils, Vector2, type DirectionalLight, type Mesh, type ShaderMaterial } from "three";
import type { GazeTarget } from "./assistant-model";
import type { CompanionViewport } from "./companion-flight";

const vertexShader = `
  varying vec2 screenUv;

  void main() {
    screenUv = uv;
    gl_Position = vec4(position.xy, 0.999, 1.0);
  }
`;

const fragmentShader = `
  varying vec2 screenUv;
  uniform vec2 aspect;
  uniform vec2 cursor;
  uniform float clock;
  uniform float presence;
  uniform float interest;
  uniform float blink;
  uniform float greeting;
  uniform float day;
  uniform float compact;

  float strand(float phase) {
    float distanceToLine = abs(fract(phase + 0.5) - 0.5);
    float pixelWidth = clamp(fwidth(phase) * 0.7, 0.05, 0.40);
    return (1.0 - smoothstep(0.066, 0.066 + pixelWidth, distanceToLine))
      * mix(1.0, 0.72, pixelWidth);
  }

  void main() {
    vec2 p = (screenUv - vec2(0.50, 0.565)) * aspect - cursor * 0.019;
    p.y *= 1.075;
    float radius = length(p);
    if (radius < 0.255 || radius > 0.56) discard;

    float angle = atan(p.y, p.x) + clock * 0.058;
    float curl = sin(5.0 * angle - clock * 0.33 + radius * 9.0);
    float crest = sin(7.0 * angle + clock * 0.29 - radius * 15.0);
    float edge = 0.379 + 0.021 * curl + 0.014 * sin(3.0 * angle + clock * 0.18) + 0.012 * crest;
    float spread = 0.084 + 0.021 * sin(4.0 * angle - clock * 0.29) + 0.011 * crest;
    float q = (radius - edge) / spread;
    float ribbon = 1.0 - smoothstep(0.42, 1.0, abs(q));
    float fold = 0.62 + 0.52 * smoothstep(-0.67, 0.88, curl);
    float phase = q * mix(21.5, 13.5, compact) * fold;
    float fibers = strand(phase) * ribbon;
    if (compact < 0.5) {
      float second = q + 0.23 * sin(6.0 * angle + clock * 0.17 + q * 2.9);
      fibers += 0.26 * strand(second * 17.0) * (1.0 - smoothstep(0.36, 0.97, abs(second)));
    }

    float highlights = smoothstep(0.2, 0.96, sin(angle * 6.0 + curl * 1.7 + clock * 0.23));
    float ridge = abs(q + 0.11 + 0.16 * crest);
    float glint = exp(-ridge * 18.0) * highlights;
    float core = exp(-ridge * 49.0) * highlights * highlights;
    float haze = exp(-abs(q) * 2.4) * (0.08 + 0.105 * highlights);
    float ripple = 0.0;
    if (greeting < 1.0) {
      float travel = mix(0.285, 0.508, greeting);
      float crestDistance = abs(radius - travel);
      ripple = (1.0 - smoothstep(0.0007, 0.006, crestDistance))
        * smoothstep(0.0, 0.16, greeting) * (1.0 - greeting) * 0.57;
    }

    float response = 1.0 + interest * 0.17 + blink * 0.095 + (1.0 - greeting) * 0.22;
    float light = (fibers * (0.42 + 0.47 * highlights) + glint * 0.28 + core * 0.36 + haze + ripple) * response;
    vec3 violet = mix(vec3(0.61, 0.27, 0.99), vec3(0.49, 0.24, 0.78), day);
    vec3 lavender = mix(vec3(0.94, 0.73, 1.0), vec3(0.73, 0.52, 0.93), day);
    vec3 tint = mix(violet, lavender, clamp(highlights * 0.65 + glint * 0.45 + ripple, 0.0, 1.0));
    gl_FragColor = vec4(tint, min(0.83, light) * presence * mix(0.82, 0.59, day));
  }
`;

export function HeroEnergy({ pointer, viewport, greeting, blink, presence, reduced, dark }: {
  pointer: RefObject<GazeTarget>;
  viewport: RefObject<CompanionViewport | null>;
  greeting: RefObject<number>;
  blink: RefObject<number>;
  presence: RefObject<number>;
  reduced: boolean;
  dark: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const mesh = useRef<Mesh>(null);
  const rim = useRef<DirectionalLight>(null);
  const material = useRef<ShaderMaterial>(null);
  const lastGreeting = useRef(greeting.current);
  const initialUniforms = useMemo(() => ({
    aspect: { value: new Vector2(1, 1) },
    cursor: { value: new Vector2() },
    clock: { value: 0 },
    presence: { value: 0 },
    interest: { value: 0 },
    blink: { value: 0 },
    greeting: { value: 1 },
    day: { value: 0 },
    compact: { value: 0 },
  }), []);

  useEffect(() => {
    invalidate();
    if (!reduced) return;
    const refresh = () => invalidate();
    window.addEventListener("scroll", refresh, { passive: true });
    return () => window.removeEventListener("scroll", refresh);
  }, [dark, invalidate, reduced]);

  useFrame(({ size }, delta) => {
    const uniforms = material.current?.uniforms;
    if (!uniforms) return;
    const amount = presence.current;
    if (mesh.current) mesh.current.visible = amount > 0.003;
    if (rim.current) rim.current.intensity = amount * (dark ? 0.42 : 0.22);
    const rect = viewport.current;
    if (amount <= 0.003 || !rect || !rect.width || !rect.height) {
      lastGreeting.current = greeting.current;
      uniforms.greeting.value = 1;
      return;
    }

    const dt = Math.min(delta, 0.065);
    const target = pointer.current;
    const track = !reduced && target.active;
    const x = track ? (target.x - rect.left) / rect.width * 2 - 1 : 0;
    const y = track ? 1 - (target.y - rect.top) / rect.height * 2 : 0;
    const near = track ? 1 - MathUtils.smoothstep(Math.hypot(x, y), 0.1, 1.6) : 0;
    if (lastGreeting.current !== greeting.current) {
      lastGreeting.current = greeting.current;
      uniforms.greeting.value = 0;
    }

    const minSide = Math.max(1, Math.min(size.width, size.height));
    uniforms.aspect.value.set(size.width / minSide, size.height / minSide);
    uniforms.cursor.value.set(
      reduced ? 0 : MathUtils.damp(uniforms.cursor.value.x, MathUtils.clamp(x, -1, 1) * near, 4, dt),
      reduced ? 0 : MathUtils.damp(uniforms.cursor.value.y, MathUtils.clamp(y, -1, 1) * near, 4, dt),
    );
    uniforms.clock.value = reduced ? 0 : uniforms.clock.value + dt;
    uniforms.presence.value = amount;
    uniforms.interest.value = reduced ? 0 : MathUtils.damp(uniforms.interest.value, near, 4, dt);
    uniforms.blink.value = reduced ? 0 : blink.current;
    uniforms.greeting.value = reduced ? 1 : Math.min(1, uniforms.greeting.value + dt / 1.37);
    uniforms.day.value = dark ? 0 : 1;
    uniforms.compact.value = size.width < 490 ? 1 : 0;
  });

  return (
    <>
      <directionalLight ref={rim} position={[1.8, 1.1, -2.4]} color="#bb8cff" intensity={0} />
      <mesh ref={mesh} frustumCulled={false} renderOrder={-1} visible={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial ref={material} uniforms={initialUniforms} vertexShader={vertexShader} fragmentShader={fragmentShader}
          transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}
