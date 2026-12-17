"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, BriefcaseBusiness, ChevronDown, GraduationCap, Shield } from "lucide-react";
import { useEffect, useRef } from "react";
import { experience, experienceCopy, type TimelineEntry } from "@/data/experience";
import styles from "./experience.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Locale = keyof typeof experienceCopy;

const markers = { freelance: BriefcaseBusiness, education: GraduationCap, internship: Shield };
const placement = { freelance: 0, internship: 1, education: 2 };
const entries = [...experience].sort((a, b) => placement[a.kind] - placement[b.kind]);

function ExperienceEntry({ entry, locale }: { entry: TimelineEntry; locale: Locale }) {
  const Marker = markers[entry.kind];
  const freelance = entry.kind === "freelance";
  const details = [entry.degree?.[locale], entry.location?.[locale]].filter(Boolean).join(" · ");

  return (
    <li className={styles.entry}>
      <div className={styles.node} aria-hidden="true" />
      <div className={styles.card} data-companion-obstacle>
        <p className={styles.date}>
          <Marker aria-hidden="true" strokeWidth={1.65} />
          <span>
            <time dateTime={entry.start.dateTime}>{entry.start.label[locale]}</time>
            {" – "}
            {entry.end.dateTime
              ? <time dateTime={entry.end.dateTime}>{entry.end.label[locale]}</time>
              : entry.end.label[locale]}
          </span>
        </p>
        <h3>{freelance ? entry.title[locale] : entry.organization[locale]}</h3>
        {!freelance && <p className={styles.role}>{entry.title[locale]}</p>}
        <p className={styles.description}>{entry.description[locale]}</p>
        {entry.project && (
          <a className={styles.projectLink} href={`#${entry.project.slug}`}>
            {entry.project.label[locale]} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        )}
        <details className={styles.details}>
          <summary>{experienceCopy[locale].details} <ChevronDown size={15} aria-hidden="true" /></summary>
          {freelance && <p>{entry.organization[locale]}</p>}
          {details && <p>{details}</p>}
          <ul>
            {entry.highlights.map((highlight) => <li key={highlight.tr}>{highlight[locale]}</li>)}
          </ul>
        </details>
      </div>
      {entry.kind === "internship" && (
        <div className={styles.rail} data-companion-space="0.5" data-companion-timeline aria-hidden="true" />
      )}
    </li>
  );
}

export function Experience({ locale = "tr" }: { locale?: Locale }) {
  const copy = experienceCopy[locale];
  const scope = useRef<HTMLElement>(null);
  const timeline = useRef<HTMLOListElement>(null);

  useGSAP(() => {
    if (!timeline.current) return;
    const track = timeline.current;
    const cards = gsap.utils.toArray<HTMLElement>(`.${styles.card}`, track);
    const nodes = gsap.utils.toArray<HTMLElement>(`.${styles.node}`, track);
    const media = gsap.matchMedia();

    media.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 761px)" }, ({ conditions }) => {
      if (!conditions?.motion) return;

      let thresholds = nodes.map(() => 1);
      function paint(progress: number) {
        track.style.setProperty("--timeline-fill", String(progress));
        nodes.forEach((node, index) => {
          const intensity = gsap.utils.clamp(0, 1, (progress - thresholds[index]) * 18 + 0.5);
          node.style.setProperty("--node-light", String(intensity));
        });
      }

      ScrollTrigger.create({
        trigger: track,
        start: "top 75%",
        end: "bottom 75%",
        onRefresh: (trigger) => {
          const bounds = track.getBoundingClientRect();
          thresholds = nodes.map((node) => (node.getBoundingClientRect().top + node.offsetHeight / 2 - bounds.top) / bounds.height);
          paint(trigger.progress);
        },
        onUpdate: (trigger) => paint(trigger.progress),
      });

      cards.forEach((card, index) => {
        gsap.fromTo(card, {
          opacity: 0.5,
          x: conditions.desktop ? (index % 2 ? 22 : -22) : 0,
          y: conditions.desktop ? 0 : 12,
        }, {
          opacity: 1, x: 0, y: 0, ease: "none",
          scrollTrigger: { trigger: card.parentElement, start: "top 87%", end: "top 65%", scrub: true },
        });
      });

      return () => {
        track.style.removeProperty("--timeline-fill");
        nodes.forEach((node) => node.style.removeProperty("--node-light"));
      };
    });

    let height = track.offsetHeight;
    const resize = new ResizeObserver(() => {
      if (track.offsetHeight === height) return;
      height = track.offsetHeight;
      ScrollTrigger.refresh(true);
    });
    resize.observe(track);
    return () => { resize.disconnect(); media.revert(); };
  }, { scope });

  useEffect(() => {
    const section = scope.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => section.toggleAttribute("data-atmosphere-visible", entry.isIntersecting));
    observer.observe(section);

    let anchorFrame = 0;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (location.hash === "#experience" && navigation?.type !== "back_forward") {
      // Let the pinned project sections establish their heights before honoring the deep link.
      anchorFrame = requestAnimationFrame(() => {
        anchorFrame = requestAnimationFrame(() => {
          if (location.hash === "#experience") section.scrollIntoView({ block: "start", behavior: "instant" });
        });
      });
    }
    return () => { observer.disconnect(); cancelAnimationFrame(anchorFrame); };
  }, []);

  return (
    <section ref={scope} id="experience" className={styles.section} aria-labelledby="home-experience">
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className={styles.layout}>
        <div className={styles.intro}>
          <p className={styles.label} data-companion-text>{copy.label}</p>
          <h2 id="home-experience" data-companion-text>{copy.heading[0]} <span>{copy.heading[1]}</span></h2>
        </div>
        <ol ref={timeline} className={styles.timeline} role="list">
          {entries.map((entry) => <ExperienceEntry key={entry.id} entry={entry} locale={locale} />)}
        </ol>
      </div>
    </section>
  );
}
