"use client";

import { useEffect, useRef } from "react";
import styles from "./contact.module.css";

const strands = Array.from({ length: 24 }, (_, i) => {
  const spread = i - 11.5;
  return {
    path: `M -160 ${318 + spread * 6.2}
      C 16 ${292 + spread * 7.5}, 205 ${405 + spread * 5.6}, 410 ${367 + spread * 1.9}
      C 622 ${329 + spread * 2.1}, 706 ${491 + spread * 7.2}, 935 ${344 + spread * 4.8}
      C 1120 ${224 + spread * 5.8}, 1228 ${96 + spread * 9.6}, 1580 ${96 + spread * 8.7}`,
    opacity: (0.24 + 0.62 * Math.sin((i + 2) / 28 * Math.PI)).toFixed(3),
    width: i % 6 === 0 ? 1.45 : 0.7,
  };
});

const echoes = Array.from({ length: 9 }, (_, i) => ({
  path: `M -180 ${402 + i * 4} C 118 ${291 + i * 6}, 270 ${492 + i * 3}, 550 ${412 + i * 3}
    S 915 ${422 + i * 5}, 1130 ${301 + i * 6} S 1410 ${234 + i * 7}, 1550 ${121 + i * 8}`,
  opacity: 0.2 + (i % 4) * 0.12,
}));

const particles = Array.from({ length: 37 }, (_, i) => ({
  x: 23 + (i * 359) % 1394,
  y: 34 + (i * 97) % 360,
  radius: i % 8 === 0 ? 1.45 : 0.5 + (i % 4) * 0.16,
  opacity: 0.2 + (i % 6) * 0.105,
}));

export function ContactAtmosphere() {
  const surface = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    let visible = false;
    const sync = () => element.toggleAttribute("data-visible", visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  return (
    <div className={styles.atmosphere} ref={surface} aria-hidden="true">
      <div className={styles.grid} />
      <svg className={styles.aurora} viewBox="0 0 1440 460" preserveAspectRatio="none">
        <defs>
          <linearGradient id="contact-aurora-strands" x1="0" y1="390" x2="1440" y2="125" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--aurora-violet)" stopOpacity=".1" />
            <stop offset=".22" stopColor="var(--aurora-violet)" stopOpacity=".74" />
            <stop offset=".48" stopColor="var(--aurora-purple)" stopOpacity=".35" />
            <stop offset=".77" stopColor="var(--aurora-purple)" stopOpacity=".86" />
            <stop offset=".91" stopColor="var(--aurora-lavender)" />
            <stop offset="1" stopColor="var(--aurora-lavender)" stopOpacity=".4" />
          </linearGradient>
        </defs>
        <g className={styles.waveHalo} fill="none" stroke="url(#contact-aurora-strands)">
          <path d={strands[11].path} strokeWidth="39" />
          <path d={strands[18].path} strokeWidth="14" />
        </g>
        <g className={styles.waves} fill="none" stroke="url(#contact-aurora-strands)">
          {strands.map(({ path, opacity, width }) => <path key={path} d={path} opacity={opacity} strokeWidth={width} />)}
        </g>
        <g className={styles.echoes} fill="none" stroke="url(#contact-aurora-strands)">
          {echoes.map(({ path, opacity }) => <path key={path} d={path} opacity={opacity} strokeWidth=".7" />)}
        </g>
        <g className={styles.particles}>
          {particles.map((particle) => (
            <circle key={particle.x} cx={particle.x} cy={particle.y} r={particle.radius} opacity={particle.opacity} />
          ))}
        </g>
      </svg>
      <div className={styles.grain} />
    </div>
  );
}
