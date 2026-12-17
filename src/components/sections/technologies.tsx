"use client";

import { CodeXml, Database, Globe, Smartphone, Wrench } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { technologyCopy, technologyGroups, type TechnologyGroup } from "@/data/technologies";
import { SectionReveal } from "./section-reveal";
import styles from "./technologies.module.css";

type Locale = keyof typeof technologyCopy;

const categoryIcons = { languages: CodeXml, web: Globe, mobile: Smartphone, database: Database, tools: Wrench };

function positionSpotlight(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;

  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
  card.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
}

function TechnologyList({ group, locale }: { group: TechnologyGroup; locale: Locale }) {
  const headingId = `technology-${group.id}`;
  const CategoryIcon = categoryIcons[group.id];

  return (
    <div className={styles.card} data-section-reveal data-companion-obstacle onPointerMove={positionSpotlight}>
      <h3 id={headingId}><CategoryIcon aria-hidden="true" strokeWidth={1.65} />{group.title[locale]}</h3>
      <ul className={styles.list} aria-labelledby={headingId}>
        {group.technologies.map(({ name, icon, color }) => (
          <li key={icon} tabIndex={0} className={styles.technology}>
            <span
              aria-hidden="true"
              className={styles.icon}
              data-logo={icon}
              style={{ "--technology-icon": `url(/technologies/${icon}.svg)`, "--technology-color": color } as CSSProperties}
            >
              <span />
            </span>
            <span className={styles.name}>{name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Technologies({ locale = "tr" }: { locale?: Locale }) {
  const copy = technologyCopy[locale];
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = section.current;
    if (!element || !window.IntersectionObserver) return;

    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-atmosphere-visible", entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (location.hash !== "#technologies" || navigation?.type === "back_forward") return;

    // The pinned project showcases above can change the anchor position during hydration.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (location.hash === "#technologies") section.current?.scrollIntoView({ block: "start", behavior: "instant" });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section ref={section} id="technologies" className={styles.section} aria-labelledby="home-technologies" aria-describedby="technologies-description">
      <div className={styles.atmosphere} aria-hidden="true" />
      <SectionReveal className={styles.content} companionObstacle={false}>
        <div className={styles.intro} data-section-reveal>
          <p className={styles.label} data-companion-text>{copy.label}</p>
          <h2 id="home-technologies" data-companion-text>{copy.heading[0]} <span>{copy.heading[1]}</span></h2>
          <p id="technologies-description" className="sr-only">{copy.description}</p>
        </div>
        <div className={styles.groups}>
          {technologyGroups.map((group) => <TechnologyList key={group.id} group={group} locale={locale} />)}
        </div>
      </SectionReveal>
      <div className={styles.rail} data-companion-space="0.46" aria-hidden="true" />
    </section>
  );
}
