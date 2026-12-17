"use client";

import Image from "next/image";
import { ArrowUpRight, Minus } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/data/projects";
import { ProjectGallery } from "./project-gallery";
import styles from "./project-card.module.css";

const hoverLayout = "(min-width: 1120px) and (hover: hover) and (pointer: fine)";

type Preview = { title: string; category: string; desktop: string; mobile: string; cover?: string };

const previews = {
  belforti: { title: "BELFORTİ EYEWEAR", category: "Gözlük kataloğu", desktop: "home-collections.webp", mobile: "mobile-products.webp" },
  aureva: { title: "AUREVA REAL ESTATE", category: "Gayrimenkul ve ilan yönetim sistemi", desktop: "1.png", mobile: "15.png", cover: "anakısım.png" },
  "ember-burger": { title: "EMBER BURGER", category: "İnteraktif QR menü", desktop: "digital-menu.webp", mobile: "mobile-detail.webp" },
} satisfies Record<string, Preview>;

function Devices({ project, preview }: { project: Project; preview: Preview }) {
  const desktop = project.gallery.find(({ src }) => src.endsWith(`/${preview.desktop}`));
  const mobile = project.gallery.find(({ src }) => src.endsWith(`/${preview.mobile}`));
  if (!desktop || !mobile) return null;

  return (
    <div className={styles.devices}>
      <div className={styles.laptop}>
        <div className={styles.lid}>
          <Image src={desktop.src} width={desktop.width} height={desktop.height} alt={desktop.caption.tr} unoptimized />
        </div>
        <div className={styles.deck} aria-hidden="true" />
      </div>
      <div className={styles.phone}>
        <Image src={mobile.src} width={mobile.width} height={mobile.height} alt={mobile.caption.tr} unoptimized />
      </div>
    </div>
  );
}

export function OtherProjects({ projects }: { projects: readonly Project[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [visited, setVisited] = useState<string[]>([]);
  const section = useRef<HTMLElement>(null);
  const group = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finePointer = useRef(false);
  const expanded = hovered ?? selected;
  const cards = projects.flatMap((project) => {
    const preview: Preview | undefined = previews[project.slug as keyof typeof previews];
    return preview ? [{ project, preview }] : [];
  });
  const activeIndex = cards.findIndex(({ project }) => project.slug === expanded);

  function cancelHover() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }

  function visit(slug: string) {
    setVisited((current) => current.includes(slug) ? current : [...current, slug]);
  }

  useEffect(() => {
    const element = section.current;
    if (!element) return;

    function fitAtmosphere() {
      if (!element) return;
      const bounds = element.getBoundingClientRect();
      element.style.setProperty("--atmosphere-left", `${-bounds.left}px`);
      element.style.setProperty("--atmosphere-right", `${bounds.right - document.documentElement.clientWidth}px`);
    }

    const resize = new ResizeObserver(fitAtmosphere);
    resize.observe(element);
    resize.observe(document.documentElement);
    fitAtmosphere();

    let anchorFrame = 0;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (location.hash === "#other-projects" && navigation?.type !== "back_forward") {
      // The earlier showcases can change their height while hydrating.
      anchorFrame = requestAnimationFrame(() => {
        anchorFrame = requestAnimationFrame(() => {
          if (location.hash === "#other-projects") element.scrollIntoView({ block: "start", behavior: "instant" });
        });
      });
    }

    return () => {
      cancelAnimationFrame(anchorFrame);
      resize.disconnect();
    };
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia(hoverLayout);
    finePointer.current = desktop.matches;
    function handleMedia() {
      finePointer.current = desktop.matches;
      cancelHover();
      setHovered(null);
    }
    desktop.addEventListener("change", handleMedia);
    return () => {
      desktop.removeEventListener("change", handleMedia);
      cancelHover();
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || group.current?.querySelector("dialog[open]")) return;
      cancelHover();
      setHovered(null);
      setSelected(null);
      const card = document.getElementById(`other-${expanded}`);
      if (card?.contains(document.activeElement)) {
        card.querySelector<HTMLButtonElement>("[data-project-toggle]")?.focus({ preventScroll: true });
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded]);

  function previewOnHover(event: PointerEvent<HTMLElement>, slug: string) {
    if (!finePointer.current || event.pointerType !== "mouse" || group.current?.querySelector("dialog[open]")) return;
    if (group.current?.querySelector("[data-project-panel]:focus-within")) return;
    cancelHover();
    if (expanded === slug) return;
    timer.current = setTimeout(() => {
      setHovered(slug);
      visit(slug);
    }, 110);
  }

  function toggle(slug: string) {
    cancelHover();
    setHovered(null);
    setSelected(expanded === slug ? null : slug);
    visit(slug);
  }

  return (
    <section ref={section} id="other-projects" className={styles.section} aria-labelledby="other-projects-heading">
      <h3 id="other-projects-heading" data-companion-text>Diğer <span>çalışmalarım.</span></h3>
      <div ref={group} className={styles.group} data-active-index={activeIndex}
        onPointerLeave={() => {
          cancelHover();
          if (!group.current?.querySelector("dialog[open], [data-project-panel]:focus-within")) setHovered(null);
        }}>
        {cards.map(({ project, preview }) => {
          const active = expanded === project.slug;
          const panel = `other-${project.slug}-panel`;
          const title = `${project.slug}-title`;
          return (
            <article key={project.slug} id={`other-${project.slug}`} className={styles.card} data-brand={project.slug} data-companion-obstacle
              data-expanded={active} aria-labelledby={title}
              onPointerEnter={(event) => previewOnHover(event, project.slug)}
              onPointerLeave={cancelHover}
              onBlur={(event) => {
                if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
                if (hovered === project.slug && !group.current?.matches(":hover") && !group.current?.querySelector("dialog[open]")) setHovered(null);
              }}>
              <div className={styles.cover}>
                <Image src={`/projects/${project.slug}/${preview.cover ?? "editorial-cover.webp"}`} alt="" fill unoptimized />
              </div>
              <h4 id={title} className={styles.srOnly}>{preview.title}</h4>
              <button type="button" className={styles.toggle} data-project-toggle aria-expanded={active}
                aria-controls={panel} aria-label={`${preview.title} · ${active ? "Daralt" : "Genişlet"}`}
                onClick={() => toggle(project.slug)}>
                <span className={styles.arrow}>{active ? <Minus aria-hidden="true" /> : <ArrowUpRight aria-hidden="true" />}</span>
                <span className={styles.caption} aria-hidden="true"><strong>{preview.title}</strong><span>{preview.category}</span></span>
              </button>
              <div className={styles.panel} id={panel} data-project-panel inert={!active}>
                <div className={styles.panelInner}>
                  {(active || visited.includes(project.slug)) && <Devices project={project} preview={preview} />}
                  <div className={styles.footer}>
                    <div className={styles.projectText}>
                      <strong>{preview.title}</strong>
                      <p>{preview.category}</p>
                      <ul aria-label="Teknolojiler">{project.technologies.map((tech) => <li key={tech}>{tech}</li>)}</ul>
                      <p className={styles.srOnly}>{project.description.tr}</p>
                    </div>
                    <div className={styles.actions}>
                      <ProjectGallery project={project} />
                      {project.liveDemoUrl && (
                        <a href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer">
                          {project.liveDemoLabel?.tr ?? "Canlı Site"}
                          <ArrowUpRight size={17} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
