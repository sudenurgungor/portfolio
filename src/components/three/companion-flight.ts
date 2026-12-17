import { useEffect, useRef, useState, type RefObject } from "react";
import { MathUtils } from "three";

type ViewportBox = { left: number; top: number; width: number; height: number };
export type CompanionViewport = ViewportBox & { scroll: number };
type Pose = { x: number; y: number; scale: number };
type Bounds = { left: number; top: number; right: number; bottom: number };
type Footprint = { halfWidth: number; halfHeight: number };
type Rail = { x: number; top: number; bottom: number; anchor: number; slot?: Bounds };

type FlightElements = {
  hero: RefObject<HTMLDivElement | null>;
  intro: RefObject<HTMLDivElement | null>;
  overlay: RefObject<HTMLDivElement | null>;
  sections: RefObject<HTMLDivElement | null>;
};

const clearance = 6;
const layoutInterval = 72;
const scrubTail = 440;
const mix = MathUtils.lerp;
const ease = MathUtils.smoothstep;

function placeCompanion(
  preferred: Pose, previous: Pose | undefined, view: Bounds, body: Footprint, obstacles: Bounds[],
): Pose {
  let best = { ...preferred, scale: 0 };
  let bestCost = Infinity;

  for (const fraction of [1, 0.88, 0.74, 0.6, 0.47, 0.35, 0.28, 0.24, 0.21]) {
    const scale = preferred.scale * fraction;
    if (body.halfWidth * scale * 2 < 25) break;

    const halfWidth = body.halfWidth * scale + clearance;
    const halfHeight = body.halfHeight * scale + clearance;
    const top = view.top + halfHeight;
    const bottom = view.bottom - halfHeight;
    if (bottom < top) continue;

    const rows = [MathUtils.clamp(preferred.y, top, bottom), top, bottom];
    for (const obstacle of obstacles) {
      if (obstacle.top - halfHeight > top && obstacle.top - halfHeight < bottom) rows.push(obstacle.top - halfHeight);
      if (obstacle.bottom + halfHeight > top && obstacle.bottom + halfHeight < bottom) rows.push(obstacle.bottom + halfHeight);
    }

    for (const y of rows) {
      let left = view.left;
      const consider = (right: number) => {
        if (right - left < 2 * halfWidth) return;
        const x = MathUtils.clamp(preferred.x, left + halfWidth, right - halfWidth);
        const travel = previous ? Math.hypot(x - previous.x, y - previous.y) : 0;
        const cost = Math.hypot(x - preferred.x, y - preferred.y) + travel * 0.42 + (1 - fraction) * 440;
        if (cost >= bestCost) return;
        bestCost = cost;
        best = { x, y, scale };
      };

      // Project content crossing this row onto the horizontal axis.
      for (const obstacle of obstacles) {
        if (obstacle.top >= y + halfHeight || obstacle.bottom <= y - halfHeight) continue;
        consider(Math.min(view.right, obstacle.left));
        left = Math.max(left, obstacle.right);
      }
      consider(view.right);
    }
    if (bestCost < (1 - fraction + 0.1) * 440) break;
  }
  return best;
}

function safeScale(pose: Pose, body: Footprint, view: Bounds, obstacles: Bounds[]) {
  let scale = Math.min(
    pose.scale,
    (pose.x - view.left) / body.halfWidth,
    (view.right - pose.x) / body.halfWidth,
    (pose.y - view.top) / body.halfHeight,
    (view.bottom - pose.y) / body.halfHeight,
  );
  for (const box of obstacles) {
    const x = Math.max(box.left - pose.x, pose.x - box.right, 0);
    const y = Math.max(box.top - pose.y, pose.y - box.bottom, 0);
    scale = Math.min(scale, Math.max((x - 4) / body.halfWidth, (y - 4) / body.halfHeight));
  }
  return Math.max(0, scale);
}

function railPose(rail: Rail, scroll: number, top: number, bottom: number, reduced: boolean): Pick<Pose, "x" | "y"> {
  const slot = rail.slot;
  if (slot) {
    const drift = reduced ? 0 : 2 * ease(scroll + (top + bottom) / 2, rail.top, rail.bottom) - 1;
    return {
      x: rail.x + drift * 10,
      y: MathUtils.clamp(mix(slot.top, slot.bottom, 0.5 + drift * 0.14) - scroll, top + 64, bottom - 64),
    };
  }
  return { x: rail.x, y: mix(top, bottom, reduced ? 0.5 : rail.anchor) };
}

function getRailPosition(rails: Rail[], scroll: number, view: Bounds, reduced: boolean) {
  const middle = scroll + (view.top + view.bottom) / 2;
  let rail = rails[0];
  for (const next of rails.slice(1)) {
    const distance = Math.min((view.bottom - view.top) * 0.26, (next.bottom - next.top) * 0.45);
    if (middle < next.top - distance) break;
    if (middle < next.top + distance) {
      const from = railPose(rail, scroll, view.top, view.bottom, reduced);
      const to = railPose(next, scroll, view.top, view.bottom, reduced);
      const amount = ease(middle, next.top - distance, next.top + distance);
      return { x: mix(from.x, to.x, amount), y: mix(from.y, to.y, amount) };
    }
    rail = next;
  }
  return railPose(rail, scroll, view.top, view.bottom, reduced);
}

function documentBounds(rect: Bounds, scroll: number): Bounds {
  return { left: rect.left, right: rect.right, top: rect.top + scroll, bottom: rect.bottom + scroll };
}

function stickyPosition(project: { top: number; bottom: number; inset: number; pinHeight: number }, scroll: number) {
  return Math.min(Math.max(project.inset, project.top - scroll), project.bottom - scroll - project.pinHeight);
}

export function useCompanionFlight(
  { hero, intro, overlay, sections }: FlightElements,
  reduced: boolean,
  heroEnergy = false,
) {
  const viewport = useRef<CompanionViewport | null>(null);
  const heroPresence = useRef(1);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const heroElement = hero.current;
    const introElement = intro.current;
    const flight = overlay.current;
    const sectionList = sections.current;
    if (!heroElement || !introElement || !flight || !sectionList) return;

    const layer = flight.parentElement;
    const railElements = Array.from(sectionList.querySelectorAll<HTMLElement>("[data-companion-space]"));
    const staticElements = Array.from(sectionList.querySelectorAll<HTMLElement>("[data-companion-obstacle], [data-companion-text]"));
    const projects = Array.from(sectionList.querySelectorAll<HTMLElement>("[data-companion-project]")).map((element) => {
      const chapters = element.querySelector<HTMLElement>("[data-companion-chapters]");
      return {
        element, chapters, pin: chapters?.parentElement,
        animated: Array.from(element.querySelectorAll<HTMLElement>("[data-companion-moving]"))
          .filter((item) => !item.closest("[data-companion-chapters]")),
        pinned: false, top: 0, bottom: 0, inset: 0, pinHeight: 0, boxes: [] as Bounds[],
      };
    });
    const dock = sectionList.querySelector<HTMLElement>("[data-companion-dock]");
    const footer = document.querySelector<HTMLElement>("body > footer[data-companion-obstacle]");
    if (footer) staticElements.push(footer);
    const header = document.querySelector("body > header");
    const heroSection = heroElement.closest("section");
    let rails: Rail[] = [];
    let exclusions: Bounds[] = [];
    let heroBox = { left: 0, top: 0, width: 1, height: 1 };
    let introBox: Bounds;
    let sectionTop = Infinity;
    let headerBottom = 0;
    let dockBox: ViewportBox | undefined;
    let dockSectionTop = Infinity;
    let frame = 0;
    let lastTime = 0;
    let needsMeasure = true;
    let compactBuffer = false;
    let pose: Pose | undefined;
    let lastVisible: boolean | undefined;
    let heroLayer: boolean | undefined;
    let opacity = 1;
    let width = 0;
    let height = 0;
    let lastScroll = -1;
    let sampleTime = -Infinity;
    let sampleScroll = -Infinity;
    let movingUntil = 0;
    let nearby: Bounds[] = [];
    const obstacles: Bounds[] = [];
    let compactTarget: Pose | undefined;

    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(update);
    }

    function measure(scroll: number) {
      width = document.documentElement.clientWidth;
      height = window.visualViewport?.height ?? window.innerHeight;
      const box = heroElement!.getBoundingClientRect();
      heroBox = { left: box.left, top: box.top + scroll, width: box.width, height: box.height };
      introBox = documentBounds(introElement!.getBoundingClientRect(), scroll);
      sectionTop = sectionList!.getBoundingClientRect().top + scroll;
      headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      const dockRect = dock?.getBoundingClientRect();
      dockBox = dockRect?.width && dockRect.height
        ? { left: dockRect.left, top: dockRect.top + scroll, width: dockRect.width, height: dockRect.height }
        : undefined;
      dockSectionTop = dock?.closest("section")?.getBoundingClientRect().top ?? Infinity;
      dockSectionTop += scroll;

      const contentWidth = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--portfolio-width"));
      const margin = (width - contentWidth) / 2;
      rails = railElements.map((element) => {
        const bounds = element.getBoundingClientRect();
        const section = element.closest("section")?.getBoundingClientRect() ?? bounds;
        const timeline = element.hasAttribute("data-companion-timeline");
        const useOuterEdge = margin >= 190 && (timeline || element.hasAttribute("data-companion-edge"));
        return {
          x: useOuterEdge ? width - margin / 2 : bounds.width ? (bounds.left + bounds.right) / 2 : width * 0.9,
          top: section.top + scroll,
          bottom: section.bottom + scroll,
          anchor: Number(element.dataset.companionSpace) || 0.5,
          slot: bounds.height && timeline && !useOuterEdge ? documentBounds(bounds, scroll) : undefined,
        };
      });
      exclusions = staticElements.map((element) => {
        if (!element.hasAttribute("data-companion-text")) return documentBounds(element.getBoundingClientRect(), scroll);
        const text = document.createRange();
        text.selectNodeContents(element);
        return documentBounds(text.getBoundingClientRect(), scroll);
      });
      for (const project of projects) {
        const bounds = project.element.getBoundingClientRect();
        project.top = bounds.top + scroll;
        project.bottom = bounds.bottom + scroll;
        project.pinned = !project.chapters?.checkVisibility();
        if (project.pinned && project.pin) {
          project.inset = parseFloat(getComputedStyle(project.pin).top) || 0;
          project.pinHeight = project.pin.offsetHeight;
        } else if (project.chapters) {
          for (const element of project.chapters!.querySelectorAll("[data-companion-moving], h4, p, li, a, button")) {
            exclusions.push(documentBounds(element.getBoundingClientRect(), scroll));
          }
        }
      }
      flight!.style.width = `${box.width}px`;
      flight!.style.height = `${box.height}px`;
      sampleTime = -Infinity;
      needsMeasure = false;
    }

    function update(now: number) {
      frame = 0;
      const scroll = Math.max(0, window.scrollY);
      if (needsMeasure) measure(scroll);
      if (!rails.length || !heroBox.width || !heroBox.height) return;

      const view = { left: 2, top: headerBottom + 4, right: width - 2, bottom: height - 6 };
      const body = {
        halfWidth: Math.min(heroBox.height * 0.37, heroBox.width * 0.44),
        halfHeight: Math.min(heroBox.height * 0.31, heroBox.width * 0.38),
      };
      // The visor sits slightly above the canvas center in the existing studio camera.
      const centerOffset = heroBox.height * 0.05;
      const bodyWidth = Math.min(heroBox.height * 0.69, heroBox.width * 0.79);
      const compactWidth = MathUtils.clamp(width * 0.117, 88, 157);
      const distance = Math.max(100, Math.min(height * 0.43, (sectionTop - heroBox.height * 0.39) * 0.72));
      const hold = heroEnergy && width <= 820 ? Math.max(0, heroBox.top + heroBox.height - height * 0.92) : 0;
      const progress = reduced ? Number(scroll > hold + distance) : ease(scroll, hold + 20, hold + distance);
      heroPresence.current = 1 - ease(progress, 0.025, 0.59);
      const scrolling = scroll !== lastScroll;
      lastScroll = scroll;
      if (scrolling) movingUntil = now + scrubTail;
      let watchingPinnedLayout = false;
      if (progress > 0) {
        const activeProjects = projects.filter((project) => project.pinned && project.top < scroll + height + 180 && project.bottom > scroll - 180);
        watchingPinnedLayout = activeProjects.length > 0 && !reduced && now < movingUntil;
        const sample = !compactTarget || Math.abs(scroll - sampleScroll) > 170 ||
          (now - sampleTime >= layoutInterval && (scroll !== sampleScroll || watchingPinnedLayout || !Number.isFinite(sampleTime)));
        if (sample) {
          sampleScroll = scroll;
          sampleTime = now;
          nearby = exclusions.filter((box) => box.top < scroll + view.bottom + 180 && box.bottom > scroll + view.top - 180);
          for (const project of activeProjects) {
            const pinTop = stickyPosition(project, scroll);
            project.boxes = [];
            for (const element of project.animated) {
              if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
              const bounds = element.getBoundingClientRect();
              if (bounds.height && bounds.width) {
                // Leave a little clearance for the GSAP scrub between geometry samples.
                project.boxes.push({ left: bounds.left - 9, right: bounds.right + 9, top: bounds.top - pinTop - 8, bottom: bounds.bottom - pinTop + 8 });
              }
            }
          }
        }

        obstacles.length = 0;
        for (const box of nearby) obstacles.push(documentBounds(box, -scroll));
        for (const project of activeProjects) {
          const pinTop = stickyPosition(project, scroll);
          for (const box of project.boxes) obstacles.push(documentBounds(box, pinTop));
        }
        if (sample) {
          obstacles.sort((a, b) => a.left - b.left);
          const preferred = getRailPosition(rails, scroll, view, reduced);
          compactTarget = placeCompanion({ ...preferred, scale: compactWidth / bodyWidth }, pose, view, body, obstacles);
        }
      } else {
        obstacles.length = 0;
        compactTarget = undefined;
      }

      const target = {
        x: mix(heroBox.left + heroBox.width / 2, compactTarget?.x ?? 0, progress),
        y: mix(heroBox.top + heroBox.height / 2 - centerOffset - scroll, compactTarget?.y ?? 0, progress) - Math.sin(progress * Math.PI) * 22,
        scale: mix(1, compactTarget?.scale ?? 1, progress),
      };

      const dockLine = scroll + height * 0.68 - dockSectionTop;
      if (dockBox && dockLine > -70) {
        const dockScale = Math.min(0.43, (dockBox.width - 10) / heroBox.width, (dockBox.height - 10) / heroBox.height);
        const dockTarget = { x: dockBox.left + dockBox.width / 2, y: dockBox.top - scroll + dockBox.height / 2 - centerOffset * dockScale, scale: dockScale };
        const safeDock = safeScale(dockTarget, body, view, obstacles);
        const blend = (reduced ? Number(dockLine > 0) : ease(dockLine, -70, 135)) * ease(safeDock / dockScale, 0.78, 1);
        target.x = mix(target.x, dockTarget.x, blend);
        target.y = mix(target.y, dockTarget.y, blend);
        target.scale = mix(target.scale, dockScale, blend);
      }

      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.09) : 1 / 60;
      const previous = pose;
      pose = !previous || reduced ? target : {
        x: MathUtils.damp(previous.x, target.x, 11, dt),
        y: MathUtils.damp(previous.y, target.y, 10, dt),
        scale: MathUtils.damp(previous.scale, target.scale, 10, dt),
      };
      lastTime = now;

      const onHero = scroll < sectionTop - height * 0.75 && progress < 1;
      const heroCollision = progress > 0 ? documentBounds(introBox, -scroll) : undefined;
      if (heroCollision && heroCollision.bottom > view.top) obstacles.push(heroCollision);
      let scale = progress === 0 ? pose.scale : safeScale(pose, body, view, obstacles);
      // If a fast scroll leaves the companion fully occluded, resume in the safe lane.
      if (progress === 1 && lastVisible === false && bodyWidth * scale < 25) {
        const targetScale = safeScale(target, body, view, obstacles);
        if (bodyWidth * targetScale >= 25) {
          pose = target;
          scale = targetScale;
        }
      }
      const renderedWidth = bodyWidth * scale;
      const visible = progress === 0 || renderedWidth >= 19;
      const left = pose.x - heroBox.width * scale / 2;
      const top = pose.y + (centerOffset - heroBox.height / 2) * scale;

      if (lastVisible !== visible) flight!.style.visibility = visible ? "visible" : "hidden";
      lastVisible = visible;
      if (heroLayer !== onHero) layer?.toggleAttribute("data-companion-hero", onHero);
      heroLayer = onHero;
      const desiredOpacity = progress === 0 ? 1 : ease(renderedWidth, 19, 31);
      opacity = reduced ? desiredOpacity : Math.min(desiredOpacity, MathUtils.damp(opacity, desiredOpacity, 18, dt));
      flight!.style.opacity = String(opacity);
      flight!.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${scale})`;
      viewport.current = visible ? { left, top, width: heroBox.width * scale, height: heroBox.height * scale, scroll } : null;

      const nextCompact = compactBuffer ? pose.scale < 0.60 : pose.scale < 0.49;
      if (nextCompact !== compactBuffer || !previous) setCompact(nextCompact);
      compactBuffer = nextCompact;
      if (!reduced && (watchingPinnedLayout || (
        Math.abs(pose.x - target.x) > 0.3 ||
        Math.abs(pose.y - target.y) > 0.3 ||
        Math.abs(pose.scale - target.scale) > 0.002 || Math.abs(opacity - desiredOpacity) > 0.015
      ))) schedule();
      else lastTime = 0;
    }

    const resized = () => { needsMeasure = true; schedule(); };
    const observer = new ResizeObserver(resized);
    [heroElement, introElement, sectionList, ...railElements, ...staticElements, ...projects.map(({ element }) => element)].forEach((element) => observer.observe(element));
    if (dock) observer.observe(dock);
    if (header) observer.observe(header);
    if (heroSection) observer.observe(heroSection);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resized);
    window.visualViewport?.addEventListener("resize", resized);
    document.addEventListener("visibilitychange", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resized);
      window.visualViewport?.removeEventListener("resize", resized);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [hero, intro, overlay, sections, reduced, heroEnergy]);

  return { viewport, compact, heroPresence };
}
