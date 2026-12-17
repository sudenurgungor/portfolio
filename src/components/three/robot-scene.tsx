"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Hand } from "lucide-react";
import { useTheme } from "next-themes";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import {
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  Vector3,
  type WebGLRenderTarget,
} from "three";
import styles from "@/app/3d-test/preview.module.css";
import { AssistantModel, type GazeTarget } from "./assistant-model";
import { useCompanionFlight, type CompanionViewport } from "./companion-flight";
import { HeroEnergy } from "./hero-energy";

const motionQuery = "(prefers-reduced-motion: reduce)";
const interactiveSelector = "a[href], button, input, select, textarea, [role='button'], [role='link']";

function subscribeToMotion(update: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

function SceneMessage({ children }: { children: ReactNode }) {
  return <div className={styles.message} role="status">{children}</div>;
}

function Unavailable() {
  return <SceneMessage>3D önizleme kullanılamıyor. WebGL 2 destekleyen bir tarayıcıda tekrar deneyebilirsin.</SceneMessage>;
}

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const softboxes = [
  { position: [-3.8, 4.2, 3.3], size: [4.9, 2.5], color: "#fff4ed", intensity: 3.3 },
  { position: [4.2, 0.65, 2.1], size: [0.72, 3.2], color: "#dedcff", intensity: 1.65 },
  { position: [1.6, 3.2, -3.5], size: [4.8, 3.2], color: "#cbb6ff", intensity: 4.6 },
  { position: [-0.8, -3.7, 2.5], size: [3.8, 1.15], color: "#a89bd5", intensity: 0.7 },
] as const;

function Studio({ onReady, onContextLost }: { onReady: () => void; onContextLost: () => void }) {
  const getState = useThree((state) => state.get);
  const { width, height } = useThree((state) => state.size);

  useEffect(() => {
    const { camera, invalidate } = getState();
    camera.position.set(0.68, 0.43, 6.9);
    camera.lookAt(0, -0.16, 0);
    if ("isPerspectiveCamera" in camera) {
      camera.fov = Math.max(36, 2 * MathUtils.RAD2DEG * Math.atan(0.275 * height / Math.max(1, width)));
      camera.updateProjectionMatrix();
    }
    invalidate();
  }, [getState, width, height]);

  useEffect(() => {
    const { gl, scene, invalidate } = getState();
    const studio = new Scene();
    const focus = new Vector3();
    const plane = new PlaneGeometry();
    const materials = softboxes.map(({ position, size, color, intensity }) => {
      const material = new MeshBasicMaterial({ color, toneMapped: false });
      material.color.multiplyScalar(intensity);
      const panel = new Mesh(plane, material);
      panel.position.set(position[0], position[1], position[2]);
      panel.scale.set(size[0], size[1], 1);
      panel.lookAt(focus);
      studio.add(panel);
      return material;
    });
    const reflect = () => {
      const generator = new PMREMGenerator(gl);
      const target = generator.fromScene(studio, 0.055, 0.1, 18, { size: 128 });
      generator.dispose();
      scene.environment = target.texture;
      invalidate();
      return target;
    };
    let reflections: WebGLRenderTarget | null = reflect();
    const canvas = gl.domElement;
    const discardReflections = () => {
      scene.environment = null;
      reflections?.dispose();
      reflections = null;
    };
    const lose = () => {
      discardReflections();
      onContextLost();
    };
    const restore = () => {
      reflections = reflect();
      onReady();
    };
    canvas.addEventListener("webglcontextlost", lose);
    canvas.addEventListener("webglcontextrestored", restore);
    const frame = window.requestAnimationFrame(onReady);
    return () => {
      window.cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lose);
      canvas.removeEventListener("webglcontextrestored", restore);
      discardReflections();
      plane.dispose();
      materials.forEach((material) => material.dispose());
    };
  }, [getState, onReady, onContextLost]);

  return (
    <>
      <hemisphereLight args={["#f1edff", "#756982", 1.1]} />
      <directionalLight position={[-4.5, 5, 2.1]} color="#fff4e9" intensity={2.15} />
      <directionalLight position={[4, 0.7, 2.7]} color="#dfdeff" intensity={0.64} />
      <directionalLight position={[1.4, 3, -4]} color="#cec0ff" intensity={2.3} />
    </>
  );
}

type RobotSceneProps = {
  children: ReactNode;
  sections: ReactNode;
  backdrop?: ReactNode;
  footer?: ReactNode;
  stageOverlay?: ReactNode;
  heroEnergy?: boolean;
  classNames?: Partial<Record<"hero" | "layout" | "intro" | "stage" | "footer" | "controls" | "flight", string>>;
};

function CompanionRenderSchedule({ viewport, activity, reduced, software }: {
  viewport: RefObject<CompanionViewport | null>;
  activity: RefObject<number>;
  reduced: boolean;
  software: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (reduced) return;
    let timer = 0;
    let previous: CompanionViewport | null = null;
    let sampledAt = 0;
    let renderedAt = -Infinity;
    let fastUntil = 0;

    function tick() {
      if (document.hidden) return;
      const current = viewport.current;
      const now = performance.now();
      const moving = current !== previous || now - activity.current < 780;
      if (software && current && previous && Math.abs(current.scroll - previous.scroll) > Math.max(20, (now - sampledAt) * 0.7)) {
        fastUntil = now + 140;
      }
      const fastScroll = software && now < fastUntil;
      sampledAt = now;
      previous = current;
      // On a software renderer, CSS can move the last frame while a fast scroll is in flight.
      if (current && (!fastScroll || now - renderedAt >= 240)) {
        invalidate();
        renderedAt = now;
      }
      // Demand rendering still advances floating and blinking while idle.
      const interval = current ? (software ? (moving && !fastScroll ? 36 : 58) : (moving ? 16 : 33)) : 95;
      timer = window.setTimeout(tick, interval);
    }

    function sync() {
      window.clearTimeout(timer);
      if (!document.hidden) tick();
    }

    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [activity, invalidate, reduced, software, viewport]);

  return null;
}

export function RobotScene({ children, sections, backdrop, footer, stageOverlay, heroEnergy = false, classNames }: RobotSceneProps) {
  const stage = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const sectionList = useRef<HTMLDivElement>(null);
  const pointer = useRef<GazeTarget>({ x: 0, y: 0, active: false, interactive: false });
  const greeting = useRef(0);
  const wink = useRef(0);
  const blink = useRef(0);
  const activity = useRef(0);
  const { resolvedTheme } = useTheme();
  const reduced = useSyncExternalStore(subscribeToMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const { viewport, compact, heroPresence } = useCompanionFlight({ hero: stage, intro, overlay, sections: sectionList }, reduced, heroEnergy);
  const [renderer, setRenderer] = useState<"software" | "hardware" | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const ready = useCallback(() => setStatus("ready"), []);
  const failed = useCallback(() => setStatus("failed"), []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      // Test capability before mounting the renderer to keep the unsupported
      // path free of renderer errors. Release the probe context immediately.
      try {
        const probe = document.createElement("canvas");
        probe.width = probe.height = 1;
        const context = probe.getContext("webgl2", { antialias: false });
        if (!context) {
          failed();
          return;
        }
        const debug = context.getExtension("WEBGL_debug_renderer_info");
        const name = debug ? String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
        const software = /swiftshader|llvmpipe|software renderer/i.test(name);
        context.getExtension("WEBGL_lose_context")?.loseContext();
        setRenderer(software ? "software" : "hardware");
      } catch {
        failed();
      }
    });
    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [failed]);

  useEffect(() => {
    const contact = sectionList.current?.querySelector("[data-companion-wink]");
    if (!contact || status !== "ready") return;

    let greeted = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        greeted = false;
      } else if (!greeted && entry.intersectionRatio >= 0.3) {
        greeted = true;
        if (!window.matchMedia(motionQuery).matches) {
          wink.current++;
          activity.current = performance.now();
        }
      }
    }, { rootMargin: "-80px 0px -12% 0px", threshold: [0, 0.3] });

    observer.observe(contact);
    return () => observer.disconnect();
  }, [status]);

  useEffect(() => {
    if (reduced || status !== "ready") return;
    let touchReturn: number | undefined;
    const reset = () => {
      window.clearTimeout(touchReturn);
      pointer.current.active = false;
      pointer.current.interactive = false;
    };
    const track = (event: PointerEvent) => {
      if (!event.isPrimary || (event.pointerType === "touch" && event.buttons === 0 && event.type !== "pointerdown")) return;
      window.clearTimeout(touchReturn);
      const control = event.target instanceof Element ? event.target.closest(interactiveSelector) : null;
      const position = pointer.current;
      position.x = event.clientX;
      position.y = event.clientY;
      position.active = true;
      position.interactive = !!control && !control.matches(":disabled, [aria-disabled='true']");
      activity.current = performance.now();
    };
    const release = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      window.clearTimeout(touchReturn);
      touchReturn = window.setTimeout(reset, 680);
    };
    const leave = (event: PointerEvent) => {
      if (!event.relatedTarget && event.pointerType !== "touch") reset();
    };
    const onVisibility = () => { if (document.hidden) reset(); };
    const options = { passive: true, capture: true };
    window.addEventListener("pointermove", track, options);
    window.addEventListener("pointerdown", track, options);
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", reset, options);
    window.addEventListener("pointerout", leave, options);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      reset();
      window.removeEventListener("pointermove", track, true);
      window.removeEventListener("pointerdown", track, true);
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", reset, true);
      window.removeEventListener("pointerout", leave, true);
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced, status]);

  const controls = (
    <div className={`${styles.controls} ${classNames?.controls ?? ""}`}>
      {status === "ready" && (
        reduced ? <p className={styles.hint}>Azaltılmış hareket etkin.</p> : (
          <button className={styles.greet} type="button" onClick={() => { greeting.current++; activity.current = performance.now(); }}>
            <Hand size={16} aria-hidden="true" />
            Selam ver
          </button>
        )
      )}
    </div>
  );

  return (
    <>
      <section id="home" className={`${styles.hero} ${classNames?.hero ?? ""}`} aria-labelledby="hero-title">
        {backdrop}
        <div className={`${styles.preview} ${classNames?.layout ?? ""}`}>
          <div className={`${styles.intro} ${classNames?.intro ?? ""}`} ref={intro}>
            {children}
            {!footer && controls}
          </div>
          <div className={`${styles.stage} ${classNames?.stage ?? ""}`} ref={stage}
            data-energy-ready={heroEnergy && status === "ready" ? "true" : undefined}>
            {stageOverlay}
            {status === "loading" && <SceneMessage>3D önizleme yükleniyor…</SceneMessage>}
            {status === "failed" && <Unavailable />}
          </div>
        </div>
        {footer && <div className={classNames?.footer}>{footer}{controls}</div>}
      </section>
      <div className={styles.sections} ref={sectionList}>{sections}</div>
      <div className={styles.flightLayer} aria-hidden="true">
        <div className={`${styles.flight} ${classNames?.flight ?? ""}`} ref={overlay} data-ready={status === "ready"}>
          <div className={styles.scene} aria-hidden="true">
            {renderer && <SceneBoundary onError={failed}>
              <Canvas
                fallback={null}
                camera={{ fov: 36, near: 0.1, far: 24 }}
                dpr={renderer === "software" ? (compact ? 0.39 : 0.66) : (compact ? 0.55 : [1, 1.5])}
                resize={{ scroll: false, offsetSize: true }}
                frameloop="demand"
                gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
                style={{ pointerEvents: "none" }}
              >
                <Studio onReady={ready} onContextLost={failed} />
                {status !== "failed" && <CompanionRenderSchedule viewport={viewport} activity={activity} reduced={reduced} software={renderer === "software"} />}
                <AssistantModel pointer={pointer} viewport={viewport} greeting={greeting} wink={wink}
                  blinkRef={heroEnergy ? blink : undefined} reduced={reduced} />
                {heroEnergy && <HeroEnergy pointer={pointer} viewport={viewport} greeting={greeting} blink={blink}
                  presence={heroPresence} reduced={reduced} dark={resolvedTheme === "dark"} />}
              </Canvas>
            </SceneBoundary>}
          </div>
        </div>
      </div>
    </>
  );
}
