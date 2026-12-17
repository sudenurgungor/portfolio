"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./about-sky.module.css";

function random(seed: number) {
  let value = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

const staticCount = 160;
const stars = Array.from({ length: staticCount + 31 }, (_, i) => ({
  x: 8 + random(i * 7) * 1584,
  y: 7 + random(i * 7 + 1) * 736,
  radius: 0.46 + random(i * 7 + 2) ** 2 * 0.86,
  group: i % 4,
}));

const distantStars = Array.from({ length: 4 }, (_, i) => stars
  .slice(0, staticCount).filter((star) => star.group === i)
  .map(({ x, y, radius }) => {
    const r = radius.toFixed(2);
    return `M${(x - radius).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${(radius * 2).toFixed(2)} 0a${r} ${r} 0 1 0 ${(-radius * 2).toFixed(2)} 0`;
  }).join(" "));

const twinkles = stars.slice(staticCount);
const flares = [
  [40, 256, 5], [127, 523, 4], [545, 476, 7],
  [793, 699, 6], [1250, 49, 8], [1422, 634, 10], [1545, 273, 4],
] as const;

const strandCount = 22;
const seam = 10;

const pixel = (coordinate: number) => Math.round(coordinate * 100) / 100;

function ribbonPath(index: number, phase: number) {
  const lane = index - seam;
  const sweep = Math.sin(phase);
  const counter = Math.cos(phase - lane * 0.053);
  const bend = Math.sin(phase + 1.13 + lane * 0.049);
  const pinch = lane * (0.49 + 0.13 * counter);
  return `M -70 ${pixel(61 + lane * 6 + sweep * 5)}
    C 90 ${pixel(92 + lane * 4.3 + counter * 11)} 182 ${pixel(216 + lane * 0.14 + bend * 10)} 365 ${pixel(206 + pinch + sweep * 7)}
    C 566 ${pixel(197 + lane * 1.25 + bend * 8)} 744 ${pixel(162 + lane * 2.05 + counter * 12)} 950 ${pixel(129 + lane * 1.3 + sweep * 6)}
    C 1200 ${pixel(95 + lane * 2.65 - sweep * 14)} 1485 ${pixel(143 + lane * 2.3 + bend * 10)} 1625 ${pixel(24 + lane * 2.1 + counter * 9)}
    S 1730 ${1 + lane * 2} 1770 ${-42 + lane * 4}`;
}

export function AboutConstellation() {
  return (
    <svg className={styles.constellation} data-about-constellation viewBox="0 0 246 78" aria-hidden="true">
      <defs>
        <radialGradient id="about-constellation-halo">
          <stop stopColor="var(--sky-flare)" stopOpacity=".72" />
          <stop offset=".33" stopColor="var(--sky-wave)" stopOpacity=".36" />
          <stop offset="1" stopColor="var(--sky-wave)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path className={styles.constellationLine} d="M8 51 44 34 98 20 151 69 199 56 236 76" />
      <circle cx="98" cy="20" r="15" fill="url(#about-constellation-halo)" />
      <path className={styles.constellationSparkle} d="M98 5 99 19 110 20 99 21 98 35 97 21 86 20 97 19Z" />
      <g fill="currentColor">
        <circle cx="8" cy="51" r="1.6" /><circle cx="44" cy="34" r="1.8" />
        <circle cx="98" cy="20" r="2.2" /><circle cx="151" cy="69" r="1.75" />
        <circle cx="199" cy="56" r="1.75" /><circle cx="236" cy="76" r="1.55" />
      </g>
    </svg>
  );
}

export function AboutSky() {
  const sky = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = sky.current;
    const owner = element?.closest("section");
    if (!element || !owner) return;
    const surface = element;
    const section = owner;
    const constellation = section.querySelector<SVGElement>("[data-about-constellation]");
    const strands = surface.querySelectorAll<SVGPathElement>("[data-ribbon-strand]");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const compact = matchMedia("(max-width: 700px)");
    let visible = false;
    let frame = 0;
    let pointerFrame = 0;
    let tick = 0;
    let elapsed = 0;
    let sampleStart = 0;
    let sampleFrames = 0;
    let restrained = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
    let sampled = restrained;
    let x = 0;
    let y = 0;

    function paint(phase: number) {
      const stride = compact.matches && !motion.matches ? 2 : 1;
      for (let index = 0; index < strands.length; index += stride) {
        if (restrained && !motion.matches && index !== seam && index % 3 === 1) continue;
        strands[index].setAttribute("d", ribbonPath(index, phase));
      }
    }

    function animate(now: number) {
      if (!sampled) {
        if (!sampleStart) sampleStart = now;
        sampleFrames++;
        if (now - sampleStart >= 1650) {
          sampled = true;
          restrained = sampleFrames * 1000 / (now - sampleStart) < 24;
          section.toggleAttribute("data-sky-lite", restrained);
        }
      }
      if (!tick) tick = now;
      const interval = now - tick;
      // Recompute only the small SVG ribbon, at most 20 times per second.
      if (interval >= (restrained ? 90 : 48)) {
        elapsed += Math.min(180, interval);
        tick = now;
        paint((elapsed % 29400) / 29400 * 2 * Math.PI);
      }
      frame = requestAnimationFrame(animate);
    }

    function resetPointer() {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      surface.style.removeProperty("--sky-x");
      surface.style.removeProperty("--sky-y");
      constellation?.style.removeProperty("--constellation-near");
    }

    function track(event: PointerEvent) {
      if (!visible || motion.matches || !pointer.matches || event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        surface.style.setProperty("--sky-x", `${(x / window.innerWidth - 0.5) * 18}px`);
        surface.style.setProperty("--sky-y", `${(y / window.innerHeight - 0.5) * 12}px`);
        if (constellation) {
          const node = constellation.getBoundingClientRect();
          const distance = Math.hypot(x - node.left - node.width * 0.5, y - node.top - node.height * 0.5);
          constellation.style.setProperty("--constellation-near", String(Math.max(0, 1 - distance / 140)));
        }
      });
    }

    function sync() {
      const active = visible && !motion.matches && !document.hidden;
      section.toggleAttribute("data-sky-active", active);
      if (active) {
        if (!frame) frame = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        tick = 0;
        sampleStart = 0;
        sampleFrames = 0;
        resetPointer();
        if (motion.matches) paint(0);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    section.toggleAttribute("data-sky-lite", restrained);
    observer.observe(section);
    section.addEventListener("pointermove", track, { passive: true });
    section.addEventListener("pointerleave", resetPointer);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    pointer.addEventListener("change", resetPointer);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      resetPointer();
      section.removeAttribute("data-sky-active");
      section.removeAttribute("data-sky-lite");
      section.removeEventListener("pointermove", track);
      section.removeEventListener("pointerleave", resetPointer);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      pointer.removeEventListener("change", resetPointer);
    };
  }, []);

  return (
    <div ref={sky} className={styles.sky} data-about-sky aria-hidden="true">
      <div className={styles.mist} />
      <div className={styles.depth}>
        <svg className={styles.stars} viewBox="0 0 1600 750" preserveAspectRatio="xMidYMid slice">
          <g className={styles.starDrift}>
            {distantStars.map((path, i) => (
              <path key={i} d={path} fill="currentColor" opacity={0.26 + i * 0.14} />
            ))}
            {twinkles.map(({ x, y, radius }, i) => (
              <circle key={x} className={styles.twinkle} data-sky-twinkle cx={x} cy={y} r={radius + 0.26}
                style={{
                  "--twinkle-time": `${5 + random(i + 800) * 7}s`,
                  "--twinkle-delay": `${-random(i + 900) * 12}s`,
                  "--twinkle-brightness": 0.46 + random(i + 500) * 0.46,
                } as CSSProperties} />
            ))}
            {flares.map(([x, y, size], i) => (
              <path key={x} className={styles.flare} transform={`translate(${x} ${y})`}
                d={`M0 -${size} .65 -.65 ${size * 0.74} 0 .65 .65 0 ${size} -.65 .65 -${size * 0.74} 0 -.65 -.65Z`}
                style={{ "--twinkle-time": `${7 + i * 1.17}s`, "--twinkle-delay": `${-i * 2.09}s` } as CSSProperties} />
            ))}
          </g>
        </svg>
        <span className={styles.meteor} data-sky-meteor />
      </div>
      <svg className={styles.ribbon} viewBox="0 -32 1660 280" preserveAspectRatio="none">
        <defs>
          <linearGradient id="about-ribbon-thread" x1="0" x2="1660" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--sky-wave)" stopOpacity=".14" />
            <stop offset=".19" stopColor="var(--sky-wave)" stopOpacity=".71" />
            <stop offset=".31" stopColor="var(--sky-wave)" stopOpacity=".49" />
            <stop offset=".64" stopColor="var(--sky-wave)" stopOpacity=".25" />
            <stop offset=".84" stopColor="var(--sky-wave)" stopOpacity=".32" />
            <stop offset=".945" stopColor="var(--sky-wave)" stopOpacity=".65" />
            <stop offset="1" stopColor="var(--sky-wave)" stopOpacity=".82" />
          </linearGradient>
          <linearGradient id="about-ribbon-light" x1="0" x2="1660" gradientUnits="userSpaceOnUse">
            <stop stopColor="var(--sky-wave)" stopOpacity=".01" />
            <stop offset=".115" stopColor="var(--sky-wave)" stopOpacity=".2" />
            <stop offset=".19" stopColor="var(--sky-flare)" />
            <stop offset=".27" stopColor="var(--sky-wave)" stopOpacity=".62" />
            <stop offset=".48" stopColor="var(--sky-wave)" stopOpacity=".05" />
            <stop offset=".79" stopColor="var(--sky-wave)" stopOpacity=".025" />
            <stop offset=".93" stopColor="var(--sky-wave)" stopOpacity=".54" />
            <stop offset="1" stopColor="var(--sky-flare)" stopOpacity=".92" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#about-ribbon-thread)" strokeWidth=".68">
          {Array.from({ length: strandCount }, (_, i) => (
            <path className={styles.thread} data-ribbon-strand key={i} id={i === seam ? "about-ribbon-center" : undefined} d={ribbonPath(i, 0)} />
          ))}
        </g>
        <use href="#about-ribbon-center" className={styles.ribbonGlow} fill="none" stroke="url(#about-ribbon-light)" strokeWidth="9" />
        <use href="#about-ribbon-center" fill="none" stroke="url(#about-ribbon-light)" strokeWidth="1.8" />
      </svg>
    </div>
  );
}
