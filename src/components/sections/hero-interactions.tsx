"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import styles from "./hero.module.css";

const fineMotion = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const floorStrands = Array.from({ length: 15 }, (_, i) =>
  `M -100 ${146 + i * 3} C 85 ${118 + i * 6}, 179 ${209 - i * 2}, 363 ${165 + i}
    S 482 ${91 + i * 4}, 666 ${145 + i * 3} S 970 ${169 + i * 2}, 1510 ${106 + i * 5}`,
);
const stars = Array.from({ length: 26 }, (_, i) => ({
  x: 165 + (i * 197) % 1240,
  y: 22 + (i * 127) % 395,
  radius: i % 6 === 0 ? 1.15 : 0.65,
}));

export function HeroBackdrop() {
  const backdrop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = backdrop.current;
    const hero = element?.parentElement;
    if (!element || !hero) return;
    const preference = window.matchMedia(fineMotion);
    let frame = 0;
    let visible = false;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      element.style.setProperty("--spot-x", `${x - rect.left}px`);
      element.style.setProperty("--spot-y", `${y - rect.top}px`);
      element.style.setProperty("--floor-visibility", String(Math.max(0, Math.min(1, rect.bottom / (innerHeight * 0.82)))));
    };
    const move = (event: globalThis.PointerEvent) => {
      if (!visible || document.hidden || event.pointerType !== "mouse" || !preference.matches) return;
      x = event.clientX;
      y = event.clientY;
      element.dataset.active = "true";
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      delete element.dataset.active;
    };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset);
    preference.addEventListener("change", reset);
    const scroll = () => { if (visible && !document.hidden && !frame) frame = window.requestAnimationFrame(paint); };
    const sync = () => {
      element.toggleAttribute("data-in-view", visible && !document.hidden);
      if (visible && !document.hidden) scroll();
      else reset();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(hero);
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      reset();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      preference.removeEventListener("change", reset);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("visibilitychange", sync);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={backdrop} className={styles.backdrop} aria-hidden="true">
      <svg className={styles.stars} viewBox="0 0 1440 430" preserveAspectRatio="xMidYMid slice">
        {stars.map(({ x, y, radius }) => <circle key={x} cx={x} cy={y} r={radius} />)}
      </svg>
      <div className={styles.floor} />
      <svg className={styles.floorWaves} viewBox="0 0 1440 220" preserveAspectRatio="none">
        <defs>
          <linearGradient id="hero-floor-strands" gradientUnits="userSpaceOnUse" x1="0" x2="1440">
            <stop stopColor="currentColor" stopOpacity=".24" />
            <stop offset=".31" stopColor="currentColor" stopOpacity=".69" />
            <stop offset=".61" stopColor="currentColor" stopOpacity=".19" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#hero-floor-strands)" strokeWidth=".8">
          {floorStrands.map((path) => <path key={path} d={path} />)}
        </g>
      </svg>
    </div>
  );
}

export function MagneticLink() {
  const move = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse" || !window.matchMedia(fineMotion).matches) return;
    const link = event.currentTarget;
    const bounds = link.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / bounds.width;
    const y = (event.clientY - bounds.top - bounds.height / 2) / bounds.height;
    link.style.setProperty("--magnet-x", `${x * 16}px`);
    link.style.setProperty("--magnet-y", `${y * 12}px`);
    link.style.setProperty("--button-reflection", `${(x + 0.5) * 100}%`);
  };
  const reset = (event: PointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.removeProperty("--magnet-x");
    event.currentTarget.style.removeProperty("--magnet-y");
    event.currentTarget.style.removeProperty("--button-reflection");
  };

  return (
    <a className={styles.primary} href="#projects" onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
      <span className={styles.primaryFace}>
        Projelerimi Keşfet <ArrowUpRight size={18} aria-hidden="true" />
      </span>
    </a>
  );
}
