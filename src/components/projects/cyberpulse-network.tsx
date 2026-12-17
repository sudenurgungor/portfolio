"use client";

import { useEffect, useRef } from "react";
import styles from "./cyberpulse-story.module.css";

const view = { width: 1440, height: 760 };

function mesh(columns: number, rows: number, depth: number) {
  const points = Array.from({ length: columns * rows }, (_, index) => {
    const u = index % columns / (columns - 1);
    const z = Math.floor(index / columns) / (rows - 1);
    const rise = Math.max(0, (u - 0.71) / 0.29) ** 4 * (1130 - 390 * z + depth * 90)
      + Math.max(0, (0.21 - u) / 0.21) ** 3 * (710 - 390 * z);
    return {
      x: -155 + u * 1740, y: 592 + depth * 24 + z * (176 - depth * 21) - rise,
      sway: z * 3.2 + u * 5.4, wave: u * 8.1 + z * 3.3 + depth * 1.4, ripple: u * 18 - z * 5,
      amplitude: 46 - 12 * z, tiltX: 12 + 22 * z, tiltY: 10 + 14 * z,
    };
  });
  return { columns, rows, depth, points, x: new Float32Array(points.length), y: new Float32Array(points.length) };
}

function drawMesh(layer: ReturnType<typeof mesh>, time: number, tiltX: number, tiltY: number) {
  const { columns, rows, depth, points, x, y } = layer;
  let links = "";
  let ribbons = "";
  let nodes = "";

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const i = row * columns + col;
      const point = points[i];
      x[i] = Math.round(point.x + Math.sin(point.sway + time * 0.55) * 43 + tiltX * point.tiltX);
      y[i] = Math.round(point.y + Math.sin(point.wave - time * (0.54 + depth * 0.19)) * point.amplitude
        + Math.sin(point.ripple + time * 0.29) * 26 + tiltY * point.tiltY);
      if (row > 0 && (col + row) % 3 !== 0) {
        const above = i - columns + (col + 1 < columns && col % 2 === row % 2 ? 1 : 0);
        links += `M${x[i]} ${y[i]}L${x[above]} ${y[above]}`;
      }
      if ((i * 7 + row) % 9 === 0) nodes += `M${x[i] - 1} ${y[i]}h2`;
    }
    const start = row * columns;
    ribbons += `M${x[start]} ${y[start]}`;
    for (let col = 1; col < columns; col++) {
      const end = start + col;
      const from = end - 1;
      const before = Math.max(start, from - 1);
      const after = Math.min(start + columns - 1, end + 1);
      ribbons += `C${Math.round(x[from] + (x[end] - x[before]) / 6)} ${Math.round(y[from] + (y[end] - y[before]) / 6)} `
        + `${Math.round(x[end] - (x[after] - x[from]) / 6)} ${Math.round(y[end] - (y[after] - y[from]) / 6)} ${x[end]} ${y[end]}`;
    }
  }

  return { links: links + ribbons, nodes };
}

export function CyberPulseNetwork() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = svg.current;
    const section = element?.closest("article");
    if (!element || !section) return;

    const lines = [...element.querySelectorAll("[data-mesh]")];
    const nodes = [...element.querySelectorAll("[data-nodes]")];
    const lights = [...element.querySelectorAll("[data-light]")];
    const trail = element.querySelector("[data-network-trails]");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const constrained = (navigator.hardwareConcurrency || 8) < 6;
    const layers = () => (compact.matches || constrained)
      ? [mesh(16, 5, 0), mesh(13, 4, 1)]
      : [mesh(25, 7, 0), mesh(22, 6, 1), mesh(19, 5, 2)];
    let geometry: ReturnType<typeof layers> | undefined;
    let visible = false;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let px = 0;
    let py = 0;
    let x = 0;
    let y = 0;

    function paint() {
      const meshes = geometry ??= layers();
      lines.forEach((line, index) => {
        const layer = meshes[index];
        if (!layer) {
          line.removeAttribute("d");
          nodes[index].removeAttribute("d");
          return;
        }
        const shape = drawMesh(layer, elapsed, x, y);
        line.setAttribute("d", shape.links);
        nodes[index].setAttribute("d", shape.nodes);
      });
      let trails = "";
      lights.forEach((light, index) => {
        if (index >= (compact.matches || constrained ? 5 : 9)) {
          light.setAttribute("visibility", "hidden");
          return;
        }
        light.removeAttribute("visibility");
        const layer = meshes[index % meshes.length];
        const rows = Math.max(1, layer.rows - 2);
        const offset = (1 + index % rows) * layer.columns;
        const progress = ((elapsed * (0.85 + index * 0.085) + index * 3.3) % (layer.columns - 1));
        const col = Math.floor(progress);
        const from = offset + col;
        const fraction = progress - col;
        const dx = layer.x[from + 1] - layer.x[from];
        const dy = layer.y[from + 1] - layer.y[from];
        const cx = layer.x[from] + dx * fraction;
        const cy = layer.y[from] + dy * fraction;
        light.setAttribute("cx", String(cx));
        light.setAttribute("cy", String(cy));
        trails += `M${Math.round(cx - dx * 0.32)} ${Math.round(cy - dy * 0.32)}L${Math.round(cx)} ${Math.round(cy)}`;
      });
      trail?.setAttribute("d", trails);
    }

    function tick(now: number) {
      const interval = compact.matches || constrained ? 56 : 35;
      if (!last || now - last >= interval) {
        elapsed += last ? Math.min(now - last, 82) / 1000 : 0;
        last = now;
        x += (px - x) * 0.07;
        y += (py - y) * 0.07;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }

    function update() {
      cancelAnimationFrame(frame);
      last = 0;
      const active = visible && !document.hidden;
      section?.toggleAttribute("data-cyberpulse-visible", active);
      if (!active) return;
      if (reduced.matches) {
        elapsed = 0;
        x = 0;
        y = 0;
        paint();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }

    function resize() {
      geometry = undefined;
      if (visible && !document.hidden) paint();
    }

    function pointer(event: PointerEvent) {
      if (!visible || compact.matches || reduced.matches || event.pointerType === "touch") return;
      px = event.clientX / window.innerWidth * 2 - 1;
      py = event.clientY / window.innerHeight * 2 - 1;
    }

    function reset() {
      px = 0;
      py = 0;
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(section);
    reduced.addEventListener("change", update);
    compact.addEventListener("change", resize);
    document.addEventListener("visibilitychange", update);
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("pointermove", pointer, { passive: true });
    window.addEventListener("blur", reset);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      section.removeAttribute("data-cyberpulse-visible");
      reduced.removeEventListener("change", update);
      compact.removeEventListener("change", resize);
      document.removeEventListener("visibilitychange", update);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("blur", reset);
    };
  }, []);

  return (
    <svg ref={svg} className={styles.network} viewBox={`0 0 ${view.width} ${view.height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="cyberpulse-network-gradient">
          <stop stopColor="currentColor" stopOpacity=".74" />
          <stop offset=".37" stopColor="currentColor" stopOpacity=".14" />
          <stop offset=".69" stopColor="currentColor" stopOpacity=".48" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
        <radialGradient id="cyberpulse-light-pulse">
          <stop stopColor="currentColor" />
          <stop offset=".28" stopColor="currentColor" stopOpacity=".84" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className={styles.mesh}>
        <path data-mesh /><path data-mesh /><path data-mesh />
      </g>
      <g className={styles.nodes}>
        <path data-nodes /><path data-nodes /><path data-nodes />
      </g>
      <path data-network-trails className={styles.networkTrails} />
      {Array.from({ length: 9 }, (_, index) => <circle key={index} data-light r={index % 3 ? 6 : 9} className={styles.light} />)}
      <g className={styles.alertNodes} data-alert>
        {[0, 1, 2].map((index) => <circle key={index} cx="1280" cy="646" r="31" className={styles.pulse} style={{ animationDelay: `${index * -0.76}s` }} />)}
        <path d="M1100 721 C1164 692 1227 717 1280 646 S1367 619 1464 601 M1194 731 C1244 709 1304 708 1354 675 S1416 657 1464 631" className={styles.alertLinks} />
        <path d="M1100 721 C1164 692 1227 717 1280 646 S1367 619 1464 601" pathLength="100" className={styles.alertSignal} />
        <circle cx="1280" cy="646" r="15" className={styles.alertHalo} />
        <circle cx="1280" cy="646" r="5" /><circle cx="1354" cy="675" r="3" />
      </g>
    </svg>
  );
}
