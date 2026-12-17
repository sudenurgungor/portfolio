"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Clock3, Columns2, Maximize2, RotateCw } from "lucide-react";
import { useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { ProjectGallery } from "./project-gallery";
import { ScreenshotImage } from "./screenshot-image";
import styles from "./randevupro-story.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const desktop = "(min-width: 980px) and (min-height: 650px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const base = "/projects/randevupro";
const phone = [
  { file: "customer-01-home-mobile", label: "Salon ana sayfası" },
  { file: "customer-02-service-catalog-mobile", label: "Hizmet kataloğu" },
  { file: "customer-04-booking-selected-mobile", label: "Randevu seçimi" },
  { file: "customer-05-request-confirmation-mobile", label: "Alınan randevu talebi" },
  { file: "employee-04-dashboard-mobile", label: "Mobil çalışan paneli" },
];
const browser = [
  { file: "customer-home", label: "Salon ana sayfası" },
  { file: "owner-01-dashboard-desktop", label: "İşletme sahibi paneli", readable: true },
  { file: "owner-02-appointments-desktop", label: "Randevu yönetimi", readable: true },
  { file: "employee-01-dashboard-desktop", label: "Çalışan paneli", readable: true },
  { file: "employee-02-upcoming-appointments-desktop", label: "Yaklaşan randevular", readable: true },
  { file: "employee-03-working-schedule-desktop", label: "Çalışma saatleri", readable: true },
];
const openingPhone = phone[2];
const storyPhone = [openingPhone, ...phone.slice(1)];
const scenes = [
  { label: "Platform", title: "Randevu", accent: "Pro", text: "Müşterileri, işletmeleri ve çalışanları tek bir randevu yönetim sisteminde buluşturan web uygulaması." },
  { label: "Müşteri", title: "Randevunu", accent: "oluştur.", text: "Hizmetini seç, uygun çalışanı ve zamanı belirle, randevu talebini kolayca oluştur." },
  { label: "Bağlantı", title: "Randevu talebi", accent: "işletmeye ulaşır.", text: "Müşteri hizmeti ve saati seçer. İşletme, gelen talebi panelinden yönetir." },
  { label: "İşletme", title: "İşletmeni", accent: "yönet.", text: "Randevuları, hizmetleri ve çalışanları tek bir yönetim panelinden takip et." },
  { label: "Çalışan", title: "Ekibinle", accent: "uyum içinde.", text: "Çalışanlar yaklaşan randevularını ve çalışma saatlerini kendi panellerinden takip edebilir." },
];

type Screen = { file: string; label: string; readable?: boolean };

function screenSource({ file, readable }: Screen) {
  if (file === "customer-home") return `${base}/customer-home.png`;
  return `${base}/story/${readable ? "readable/" : ""}${file}.png`;
}

function FullSize({ screen }: { screen: Screen }) {
  return <a className={styles.fullSize} href={screenSource(screen)} target="_blank" rel="noopener noreferrer"
    aria-label={`${screen.label} · Tam boyut (yeni sekme)`}>Tam boyut <ArrowUpRight size={13} aria-hidden="true" /></a>;
}

function Device({ kind, screens, decorative }: {
  kind: "phone" | "browser";
  screens: readonly Screen[];
  decorative?: boolean;
}) {
  return (
    <div className={styles[kind]} data-device={kind} data-companion-moving>
      {kind === "browser" && (
        <div className={styles.chrome} aria-hidden="true">
          <span className={styles.windowControls}><i /><i /><i /></span>
          <span className={styles.navigationIcons}><ArrowLeft /><ArrowRight /><RotateCw /></span>
          <span className={styles.addressField} />
          <span className={styles.windowIcons}><Columns2 /><Maximize2 /></span>
        </div>
      )}
      <div className={styles.display}>
        {screens.map((screen, index) => (
          <ScreenshotImage
            key={`${index}-${screen.file}`}
            data-screen={index}
            src={screenSource(screen)}
            alt={decorative ? "" : screen.label}
            fill
            fetchPriority={decorative && index === 0 ? "low" : undefined}
            {...(screen.file === "customer-home" ? {
              rendition: "randevupro-home" as const,
              sizes: decorative ? "(max-width: 1200px) 50vw, 700px" : "(max-width: 720px) 91vw, 780px",
            } : screen.file === "customer-01-home-mobile" || screen.file === "customer-02-service-catalog-mobile" ? {
              rendition: "randevupro-phone" as const,
              sizes: decorative ? "280px" : "(max-width: 720px) 70vw, 224px",
            } : {})}
          />
        ))}
      </div>
    </div>
  );
}

function ScreenPicker({ kind, screens }: { kind: "phone" | "browser"; screens: readonly Screen[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className={styles.picker}>
      <Device kind={kind} screens={[screens[active]]} />
      <div className={styles.options} role="group" aria-label="Ekran görüntüleri">
        {screens.map(({ file, label }, index) => (
          <button key={file} type="button" onClick={() => setActive(index)} aria-pressed={active === index}>{label}</button>
        ))}
        <FullSize screen={screens[active]} />
      </div>
    </div>
  );
}

function SceneCopy({ index, project }: { index: number; project: Project }) {
  const scene = scenes[index];
  return (
    <>
      <p className={styles.kicker}>RandevuPro</p>
      <h4 className={index === 0 ? styles.brand : undefined}>
        {scene.title}{index !== 0 && <br />}<span className={styles.headlineAccent}>{scene.accent}</span>
      </h4>
      {index === 0 && <p className={styles.subtitle}>Online Randevu ve İşletme Yönetim Sistemi</p>}
      <p className={styles.summary}>{scene.text}</p>
      {index === 4 && <>
        <ul className={styles.stack} aria-label="Teknolojiler">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        <p className={styles.demo}>{project.demoStatus.tr}</p>
      </>}
    </>
  );
}

function Status() {
  return <div className={styles.status}><Clock3 size={19} aria-hidden="true" /><span>Onay bekliyor</span></div>;
}

const connection = "M 224 448 C 326 447 365 526 493 516 S 711 457 841 492";

export function RandevuProStory({ project }: { project: Project }) {
  const article = useRef<HTMLElement>(null);

  useGSAP(() => {
    const root = article.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add(desktop, (context) => {
      const pin = root.querySelector<HTMLElement>("[data-randevu-pin]")!;
      const stage = root.querySelector<HTMLElement>("[data-randevu-stage]")!;
      const get = (selector: string) => stage.querySelector<HTMLElement>(selector)!;
      const copies = gsap.utils.toArray<HTMLElement>("[data-randevu-copy]", stage);
      const phoneDevice = get("[data-device=phone]");
      const browserDevice = get("[data-device=browser]");
      const phoneFrame = phoneDevice.parentElement!;
      const browserFrame = browserDevice.parentElement!;
      const phoneImages = [...phoneDevice.querySelectorAll<HTMLImageElement>("[data-screen]")];
      const browserImages = [...browserDevice.querySelectorAll<HTMLImageElement>("[data-screen]")];
      // Keep the static chapters available until both opening screenshots can paint.
      let disposed = false;
      let anchorFrame = 0;
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const initialHash = location.hash;
      const target = document.getElementById(initialHash.slice(1));
      let restoreAnchor = navigation?.type !== "back_forward" && !!target &&
        (target === root || !!(root.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING));
      const cancelRestore = () => { restoreAnchor = false; };
      const scrollInputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
      if (restoreAnchor) scrollInputs.forEach((event) => window.addEventListener(event, cancelRestore, { passive: true, once: true }));
      const clearInputs = () => scrollInputs.forEach((event) => window.removeEventListener(event, cancelRestore));

      const startStory = () => {
        const segments = gsap.utils.toArray<HTMLElement>("[data-segment]", root);
        const transfer = get("[data-transfer]");
        const date = get("[data-booking-date]");
        const particle = transfer.querySelector("[data-particle]")!;
        const trail = transfer.querySelector("[data-trail]")!;
        const status = transfer.querySelector("[data-status]")!;
        const marker = { scene: 0 };
        let active = 0;

        root.dataset.randevuScene = "1";
        gsap.set(copies.slice(1), { autoAlpha: 0, y: 12 });
        gsap.set([...phoneImages.slice(1), ...browserImages.slice(1)], { opacity: 0 });
        // Size the frames in layout so the captured text isn't permanently resampled by a scaled layer.
        gsap.set([phoneFrame, browserFrame], { autoAlpha: 1 });
        gsap.set([transfer, date, status], { autoAlpha: 0 });
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: () => `top top+=${parseFloat(getComputedStyle(pin).top)}`,
            end: "bottom bottom",
            scrub: 0.36,
            invalidateOnRefresh: true,
          },
          onUpdate() {
            const next = Math.min(4, Math.floor(marker.scene));
            if (next === active) return;
            active = next;
            root.dataset.randevuScene = String(active + 1);
          },
        });

        // Fade each heading fully out before revealing the next.
        copies.slice(1).forEach((copy, index) => {
          const boundary = index + 1;
          timeline.to(copies[index], { autoAlpha: 0, y: -10, duration: 0.17, ease: "power1.in" }, boundary - 0.21)
            .to(copy, { autoAlpha: 1, y: 0, duration: 0.24, ease: "power1.out" }, boundary);
        });
        segments.forEach((segment, index) => {
          timeline.fromTo(segment, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, index);
        });

        function screen(frames: Element[], from: number, to: number, at: number) {
          timeline.set(frames[from], { zIndex: 0 }, at)
            .set(frames[to], { zIndex: 1 }, at)
            .to(frames[to], { opacity: 1, duration: 0.2, ease: "power1.inOut" }, at)
            .set(frames[from], { opacity: 0 }, at + 0.2);
        }

        timeline.to(marker, { scene: 5, duration: 5, ease: "none" }, 0)
          .to(browserFrame, { autoAlpha: 0, "--device-width": "76%", left: "23%", duration: 0.43 }, 0.78)
          .to(phoneFrame, { left: "31%", top: "50%", "--device-width": "37%", duration: 0.63, ease: "power2.inOut" }, 0.76)
          .to(date, { autoAlpha: 1, y: -6, duration: 0.2 }, 1.55)
          .to(date, { autoAlpha: 0, duration: 0.16 }, 1.88)
          .to(get("[data-light=blue]"), { opacity: 1, duration: 0.89, ease: "sine.inOut" }, 1.67)
          .to(phoneFrame, { left: "6.8%", top: "51%", "--device-width": "32%", duration: 0.59, ease: "power2.inOut" }, 1.8)
          .to(browserFrame, { autoAlpha: 1, "--device-width": "84%", left: "40%", top: "48%", duration: 0.52 }, 1.92)
          .to(transfer, { autoAlpha: 1, duration: 0.22 }, 2)
          .fromTo(particle, { strokeDashoffset: 0 }, { strokeDashoffset: -96, duration: 0.92, ease: "sine.inOut" }, 2.04)
          .fromTo(trail, { strokeDashoffset: 10 }, { strokeDashoffset: -86, duration: 0.92, ease: "sine.inOut" }, 2.04)
          .to(status, { autoAlpha: 1, y: -6, duration: 0.22 }, 2.4)
          .to(transfer, { autoAlpha: 0, duration: 0.23 }, 2.98)
          .to(get("[data-light=rose]"), { opacity: 0.2, duration: 0.65, ease: "sine.inOut" }, 2.85)
          .to(phoneFrame, { autoAlpha: 0, "--device-width": "23%", left: "6%", top: "56%", duration: 0.38 }, 2.91)
          .to(browserFrame, { left: "11%", top: "50%", "--device-width": "102%", duration: 0.52, ease: "power2.inOut" }, 2.9)
          .to(get("[data-light=violet]"), { opacity: 1, duration: 0.75, ease: "sine.inOut" }, 3.66)
          .to(get("[data-light=blue]"), { opacity: 0.36, duration: 0.78, ease: "sine.inOut" }, 3.71)
          .to(browserFrame, { left: "11%", top: "48%", "--device-width": "97%", duration: 0.51, ease: "sine.inOut" }, 3.86)
          .set(phoneFrame, { left: "90%", top: "67%", "--device-width": "20%" }, 4.28)
          .to(phoneFrame, { autoAlpha: 1, left: "84%", top: "62%", "--device-width": "26%", duration: 0.49, ease: "power2.out" }, 4.45);

        screen(phoneImages, 0, 1, 1.04);
        screen(phoneImages, 1, 2, 1.48);
        screen(phoneImages, 2, 3, 1.93);
        screen(phoneImages, 3, 4, 4.02);
        screen(browserImages, 0, 1, 1.74);
        screen(browserImages, 1, 2, 3.49);
        screen(browserImages, 2, 3, 3.99);
        screen(browserImages, 3, 4, 4.42);
        screen(browserImages, 4, 3, 4.77);

        function fitLighting() {
          const bounds = stage.getBoundingClientRect();
          stage.style.setProperty("--light-left", `${-bounds.left}px`);
          stage.style.setProperty("--light-right", `${bounds.right - document.documentElement.clientWidth}px`);
        }
        const layout = new ResizeObserver(fitLighting);
        layout.observe(stage);
        layout.observe(document.documentElement);
        fitLighting();

        let inView = false;
        const syncVisibility = () => root.toggleAttribute("data-randevu-visible", inView && !document.hidden);
        const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncVisibility(); });
        visibility.observe(root);
        document.addEventListener("visibilitychange", syncVisibility);
        return () => {
          layout.disconnect();
          visibility.disconnect();
          document.removeEventListener("visibilitychange", syncVisibility);
          stage.style.removeProperty("--light-left");
          stage.style.removeProperty("--light-right");
          delete root.dataset.randevuScene;
          root.removeAttribute("data-randevu-visible");
        };
      };

      const openingImages = [phoneImages[0], browserImages[0]];
      openingImages.forEach((image) => { image.loading = "eager"; });
      void Promise.all(openingImages.map((image) => image.decode())).then(() => {
        if (disposed) return;
        context.add(startStory);
        if (restoreAnchor) {
          anchorFrame = requestAnimationFrame(() => {
            anchorFrame = requestAnimationFrame(() => {
              // The loaded story replaces the taller fallback above later anchors.
              if (restoreAnchor && location.hash === initialHash) {
                ScrollTrigger.refresh();
                target?.scrollIntoView({ block: "start", behavior: "instant" });
              }
              clearInputs();
            });
          });
        } else {
          clearInputs();
        }
      }, () => {
        clearInputs();
        // A failed opening image leaves the static chapters and gallery usable.
      });

      return () => {
        disposed = true;
        cancelAnimationFrame(anchorFrame);
        clearInputs();
        openingImages.forEach((image) => { image.loading = "lazy"; });
      };
    });
    return () => media.revert();
  }, { scope: article });

  return (
    <article ref={article} id={project.slug} data-randevu-story data-companion-project className={styles.story}
      tabIndex={-1} aria-labelledby="randevupro-title">
      <h3 id="randevupro-title" className={styles.srOnly}>{project.name}</h3>
      <div className={styles.pin} data-randevu-pin>
        <div className={styles.toolbar} data-companion-moving>
          <div className={styles.progress} aria-hidden="true">
            {scenes.map(({ label }) => <span key={label}><i data-segment /></span>)}
          </div>
          <div className={styles.actions}>
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
              aria-label="GitHub’da İncele (tanıtım deposu, yeni sekmede açılır)">GitHub <ArrowUpRight size={15} aria-hidden="true" /></a>}
            <ProjectGallery project={project} />
          </div>
        </div>

        <div className={styles.stage} data-randevu-stage>
          <div className={styles.lighting} aria-hidden="true">
            <i className={styles.rose} data-light="rose" />
            <i className={styles.blue} data-light="blue" />
            <i className={styles.violet} data-light="violet" />
          </div>
          <div className={styles.copy}>
            {scenes.map(({ label }, index) => <div key={label} data-randevu-copy={index + 1} data-companion-moving><SceneCopy index={index} project={project} /></div>)}
          </div>
          <div className={styles.visual} aria-hidden="true">
            <div className={styles.browserPosition}><Device kind="browser" screens={browser} decorative /></div>
            <div className={styles.phonePosition}><Device kind="phone" screens={storyPhone} decorative /></div>
            <div className={styles.transfer} data-transfer>
              <svg viewBox="0 0 900 610" preserveAspectRatio="none" focusable="false">
                <path className={styles.travelLine} d={connection} />
                <path className={styles.trail} d={connection} data-trail pathLength="100" />
                <path className={styles.particle} d={connection} data-particle pathLength="100" />
              </svg>
              <div className={styles.statusPosition} data-status data-companion-moving><Status /></div>
            </div>
            <div className={styles.datePosition} data-booking-date data-companion-moving>
              <div className={styles.status}><CalendarDays size={18} /> <span>17 Aralık 2026</span><span>09:30</span></div>
            </div>
          </div>
        </div>

        <div className={styles.chapters} data-companion-chapters>
          <section><SceneCopy index={0} project={project} />
            <div className={styles.duet}><Device kind="browser" screens={[browser[0]]} /><Device kind="phone" screens={[openingPhone]} /></div>
          </section>
          <section><SceneCopy index={1} project={project} /><ScreenPicker kind="phone" screens={[phone[1], phone[2]]} /></section>
          <section><SceneCopy index={2} project={project} />
            <div className={styles.duet}><Device kind="phone" screens={[phone[3]]} /><Device kind="browser" screens={[browser[1]]} /></div>
            <div className={styles.confirmation} data-companion-moving><Status /><FullSize screen={phone[3]} /></div>
          </section>
          <section><SceneCopy index={3} project={project} /><ScreenPicker kind="browser" screens={[browser[1], browser[2]]} /></section>
          <section><SceneCopy index={4} project={project} /><ScreenPicker kind="browser" screens={browser.slice(3)} /></section>
        </div>
      </div>
    </article>
  );
}
