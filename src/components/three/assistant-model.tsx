import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BufferGeometry,
  Float32BufferAttribute,
  MathUtils,
  MeshPhysicalMaterial,
  Vector2,
  Vector3,
  type Group,
} from "three";
import type { CompanionViewport } from "./companion-flight";

export type GazeTarget = {
  x: number;
  y: number;
  active: boolean;
  interactive: boolean;
};

// Cross-sections run from the ceramic back through the stepped bezel to the
// edge of the display. Width, height, depth and curvature are co-designed so
// the seams share an edge and the enclosure reads as one manufactured part.
const profile = [
  [0.001, 0.001, -1.12, 0.03, 0, 0.96],
  [0.43, 0.35, -1.074, 0.025, 0, 0.95],
  [0.83, 0.66, -0.90, 0.025, 0, 0.89],
  [1.17, 0.875, -0.62, 0.034, 0, 0.81],
  [1.41, 1.00, -0.25, 0.047, 0.025, 0.76],
  [1.488, 1.034, 0.137, 0.061, 0.137, 0.725],
  [1.491, 1.035, 0.234, 0.065, 0.175, 0.718],
  [1.481, 1.023, 0.254, 0.066, 0.186, 0.715],
  [1.486, 1.027, 0.284, 0.067, 0.198, 0.712],
  [1.455, 0.995, 0.51, 0.085, 0.39, 0.69],
  [1.355, 0.905, 0.80, 0.11, 0.75, 0.68],
  [1.268, 0.823, 0.976, 0.13, 1, 0.68],
  [1.235, 0.792, 1.009, 0.136, 1, 0.68],
  [1.218, 0.778, 1.020, 0.136, 1, 0.68],
  [1.203, 0.763, 1.024, 0.136, 1, 0.68],
  [1.186, 0.748, 1.032, 0.136, 1, 0.68],
] as const;

const segmentCount = 112;
const samplesPerSection = 5;
const lowerSeam = 6;
const bezelStart = profile.length - 4;
const glassCenter = 0.136;
const glassDepth = 1.032;

function surfaceDepth(x: number, y: number) {
  return 0.163 * x * x + 0.193 * (y - glassCenter) ** 2;
}

function perimeter(angle: number, width: number, height: number, center: number, roundness: number) {
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return [
    Math.sign(cos) * Math.abs(cos) ** roundness * width * (1 + 0.105 * sin),
    center + Math.sign(sin) * Math.abs(sin) ** roundness * height,
  ];
}

function interpolateProfile(section: number, field: number, t: number) {
  const first = profile[Math.max(section - 1, 0)][field];
  const start = profile[section][field];
  const end = profile[section + 1][field];
  const last = profile[Math.min(section + 2, profile.length - 1)][field];
  // Limit the tangents at material breaks to keep the short bezel sections
  // free of overshoot, while retaining continuous tangents in the main shell.
  const tangent = (left: number, right: number) =>
    left * right > 0 ? (2 * left * right) / (left + right) : 0;
  const a = tangent(start - first, end - start);
  const b = tangent(end - start, last - end);
  return start + t * (a + t * (3 * (end - start) - 2 * a - b + t * (2 * (start - end) + a + b)));
}

function makeEnclosure() {
  const geometry = new BufferGeometry();
  const vertices: number[] = [];
  const indices: number[] = [];
  const lastRow = (profile.length - 1) * samplesPerSection;
  for (let row = 0; row <= lastRow; row++) {
    const section = Math.min(profile.length - 2, Math.floor(row / samplesPerSection));
    const t = row / samplesPerSection - section;
    const [width, height, depth, center, bend, roundness] = profile[section].map(
      (_, field) => interpolateProfile(section, field, t),
    );
    const start = indices.length;
    for (let step = 0; step < segmentCount; step++) {
      const angle = step / segmentCount * Math.PI * 2;
      const [x, y] = perimeter(angle, width, height, center, roundness);
      const distance = Math.min(1, Math.abs(depth - 0.24) / 0.42);
      const seamSweep = 0.13 * Math.sin(angle) * (0.5 + 0.5 * Math.cos(distance * Math.PI));
      vertices.push(x, y, depth - bend * surfaceDepth(x, y) + seamSweep);
      if (row === 0) continue;
      const a = (row - 1) * segmentCount + step;
      const b = (row - 1) * segmentCount + (step + 1) % segmentCount;
      indices.push(a, b, a + segmentCount, b, b + segmentCount, a + segmentCount);
    }
    if (row > 0) {
      const strip = Math.floor((row - 1) / samplesPerSection);
      const material = strip > bezelStart || strip === lowerSeam ? 2 : strip === bezelStart ? 1 : 0;
      const lastGroup = geometry.groups.at(-1);
      if (lastGroup?.materialIndex === material) lastGroup.count += indices.length - start;
      else geometry.addGroup(start, indices.length - start, material);
    }
  }
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeGlass() {
  const geometry = new BufferGeometry();
  const positions = [0, glassCenter, glassDepth];
  const normals = [0, 0, 1];
  const indices: number[] = [];
  const [, , , , , roundness] = profile[profile.length - 1];
  const [width, height] = profile[profile.length - 1];
  const normal = new Vector3();
  for (let ring = 1; ring <= 20; ring++) {
    for (let segment = 0; segment < segmentCount; segment++) {
      const angle = segment / segmentCount * Math.PI * 2;
      const [x, y] = perimeter(angle, width * ring / 20, height * ring / 20, glassCenter, roundness);
      positions.push(x, y, glassDepth - surfaceDepth(x, y));
      normal.set(0.326 * x, 0.386 * (y - glassCenter), 1).normalize();
      normals.push(normal.x, normal.y, normal.z);
      const current = 1 + (ring - 1) * segmentCount + segment;
      const next = 1 + (ring - 1) * segmentCount + (segment + 1) % segmentCount;
      if (ring === 1) indices.push(0, current, next);
      else indices.push(current - segmentCount, current, next, current - segmentCount, next, next - segmentCount);
    }
  }
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

function createCompanion() {
  const face = {
    gaze: { value: new Vector2() },
    mood: { value: new Vector3(1, 0, 0) },
  };
  const ceramic = new MeshPhysicalMaterial({
    color: "#eeecef", roughness: 0.26, metalness: 0.13,
    clearcoat: 0.48, clearcoatRoughness: 0.26,
  });
  const titanium = new MeshPhysicalMaterial({ color: "#b4b0bc", roughness: 0.38, metalness: 0.84 });
  const graphite = new MeshPhysicalMaterial({ color: "#292833", roughness: 0.32, metalness: 0.62 });
  const visor = new MeshPhysicalMaterial({
    color: "#080911", roughness: 0.19, metalness: 0.27,
    clearcoat: 0.62, clearcoatRoughness: 0.20, envMapIntensity: 0.57,
  });
  visor.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, face);
    shader.vertexShader = `varying vec2 displayPosition;\n${shader.vertexShader}`
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ndisplayPosition = position.xy;");
    shader.fragmentShader = `
      varying vec2 displayPosition;
      uniform vec2 gaze;
      uniform vec3 mood;

      float roundedBox(vec2 p, vec2 bounds, float r) {
        vec2 q = abs(p) - bounds + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      float eyeShape(vec2 p, float side) {
        p -= vec2(side * 0.397, 0.245) + gaze;
        p.x -= side * p.y * 0.075;
        float wink = side < 0.0 ? mood.z : 0.0;
        float openness = max(0.055, mood.x * (1.0 - 0.35 * mood.y) * (1.0 - 0.95 * wink));
        p.y -= 0.083 * mood.y * (1.0 - pow(clamp(abs(p.x) / 0.17, 0.0, 1.0), 2.0));
        return roundedBox(p, vec2(0.129 + mood.y * 0.036, 0.174 * openness), min(0.10, 0.155 * openness));
      }

      vec3 displayLight(vec2 p) {
        float eye = min(eyeShape(p, -1.0), eyeShape(p, 1.0));
        vec2 mouth = p - vec2(gaze.x * 0.43, -0.186 + gaze.y * 0.25);
        float width = 0.145 + mood.y * 0.067;
        float x = clamp(mouth.x, -width, width);
        float depth = 0.037 + mood.y * 0.042;
        float smile = length(vec2(mouth.x - x, mouth.y - depth * (pow(x / width, 2.0) - 0.5))) - 0.012;
        float e = 1.0 - smoothstep(-0.006, 0.009, eye);
        float m = 1.0 - smoothstep(-0.006, 0.007, smile);
        vec3 glow = vec3(0.25, 0.035, 0.85) * (
          0.15 * exp(-max(0.0, eye) * 23.0) * max(0.25, mood.x) +
          0.14 * exp(-max(0.0, smile) * 32.0)
        );
        vec3 eyeColor = mix(vec3(0.52, 0.17, 1.4), vec3(0.94, 0.61, 2.2),
          smoothstep(0.03, 0.42, p.y - gaze.y));
        return glow + eyeColor * e + vec3(0.55, 0.22, 1.25) * m;
      }
      ${shader.fragmentShader}
    `.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\ntotalEmissiveRadiance += displayLight(displayPosition);");
  };
  visor.customProgramCacheKey = () => "companion-visor";

  return {
    shell: makeEnclosure(),
    glass: makeGlass(),
    finishes: [ceramic, titanium, graphite],
    visor,
    face,
  };
}

export function AssistantModel({ pointer, viewport, greeting, wink, blinkRef, reduced }: {
  pointer: RefObject<GazeTarget>;
  viewport: RefObject<CompanionViewport | null>;
  greeting: RefObject<number>;
  wink: RefObject<number>;
  blinkRef?: RefObject<number>;
  reduced: boolean;
}) {
  const model = useMemo(() => createCompanion(), []);
  const root = useRef<Group>(null);
  const facePivot = useRef<Group>(null);
  const anchor = useRef(new Vector3());
  const time = useRef(0);
  const lastGreeting = useRef(0);
  const gestureTime = useRef(3);
  const lastWink = useRef(0);
  const winkTime = useRef(2);
  const attention = useRef(0);

  useEffect(() => () => {
    model.shell.dispose();
    model.glass.dispose();
    model.finishes.forEach((material) => material.dispose());
    model.visor.dispose();
  }, [model]);

  useFrame(({ camera }, delta) => {
    const body = root.current;
    const pivot = facePivot.current;
    if (!body || !pivot) return;
    const dt = Math.min(delta, 0.09);
    const damp = (from: number, to: number, rate: number) =>
      reduced ? to : MathUtils.damp(from, to, rate, dt);
    if (!reduced) time.current += dt;
    if (lastGreeting.current !== greeting.current) {
      lastGreeting.current = greeting.current;
      if (gestureTime.current > 1.55) gestureTime.current = 0;
    }
    gestureTime.current += dt;
    if (lastWink.current !== wink.current) {
      lastWink.current = wink.current;
      winkTime.current = 0;
    }
    winkTime.current = reduced ? 2 : winkTime.current + dt;
    const t = time.current;
    const gesture = gestureTime.current;
    const hello = reduced ? 0 : MathUtils.smoothstep(gesture, 0, 0.34) *
      (1 - MathUtils.smoothstep(gesture, 0.88, 1.65));
    const idle = reduced ? 0 : Math.sin(t * 1.6);
    let yaw = 0;
    let pitch = 0;
    const target = pointer.current;
    const tracking = !reduced && target.active;
    const rect = viewport.current;
    if (tracking && rect) {
      // Project the real center of the visor into viewport coordinates.
      const projected = anchor.current.set(0, glassCenter, glassDepth);
      pivot.localToWorld(projected).project(camera);
      const dx = target.x - (rect.left + (1 + projected.x) * rect.width / 2);
      const dy = target.y - (rect.top + (1 - projected.y) * rect.height / 2);
      yaw = MathUtils.clamp(Math.atan2(dx, Math.max(170, rect.width * 0.88)), -0.55, 0.55);
      pitch = MathUtils.clamp(Math.atan2(dy, Math.max(190, rect.height * 0.92)), -0.26, 0.23);
    }

    attention.current = damp(attention.current, !reduced && target.active && target.interactive ? 1 : 0, 5);
    const interest = attention.current;
    const facing = tracking ? Math.atan2(camera.position.x, camera.position.z) + yaw : -0.24;
    body.position.y = 0.09 + idle * 0.055 + hello * 0.1;
    pivot.rotation.set(
      damp(pivot.rotation.x, 0.025 + pitch + 0.018 * idle + hello * Math.sin(gesture * 9) * 0.12 - interest * 0.028, 5.5),
      damp(pivot.rotation.y, facing, 5.5),
      damp(pivot.rotation.z, -0.095 - yaw * 0.12 + idle * 0.018 + hello * 0.15, 5),
    );

    const eye = model.face.gaze.value;
    eye.set(damp(eye.x, yaw * 0.28, 10), damp(eye.y, -pitch * 0.39, 10));
    const blinkCycle = (t + 0.31 * Math.sin(t * 0.48)) % 5.1;
    const reaction = winkTime.current;
    const winkAmount = MathUtils.smoothstep(reaction, 0.12, 0.25) *
      (1 - MathUtils.smoothstep(reaction, 0.36, 0.61));
    const contactSmile = 0.67 * MathUtils.smoothstep(reaction, 0, 0.32) *
      (1 - MathUtils.smoothstep(reaction, 0.7, 1.26));
    const blink = reduced ? 1 : 0.06 + 0.94 * MathUtils.smoothstep(Math.abs(blinkCycle - 3.65), 0.012, 0.135);
    if (blinkRef) blinkRef.current = 1 - blink;
    model.face.mood.value.set(
      MathUtils.lerp(blink, 1, winkAmount),
      Math.min(1, Math.max(contactSmile, hello * 0.95 + interest * 0.29)),
      winkAmount,
    );
  });

  return (
    <group ref={root} dispose={null}>
      <group ref={facePivot}>
        <mesh geometry={model.shell} material={model.finishes} />
        <mesh geometry={model.glass} material={model.visor} />
      </group>
    </group>
  );
}
