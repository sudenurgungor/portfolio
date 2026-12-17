"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Activity, ArrowDown, Network } from "lucide-react";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { cyberPulseShowcase, type Project, type ProjectScreenshot } from "@/data/projects";
import { CyberPulseNetwork } from "./cyberpulse-network";
import { ProjectGallery } from "./project-gallery";
import styles from "./cyberpulse-story.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const desktop = "(min-width: 980px) and (min-height: 650px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const scenes = [
  { title: "Cyber", emphasis: "Pulse", body: "Ağ trafiğini analiz eden, şüpheli hareketleri tespit eden ve güvenlik olaylarını tek bir panelde gösteren bir sistem geliştirdim." },
  { title: "Gerçek zamanlı", emphasis: "ağ izleme.", body: "Ağ trafiğini anlık olarak izleyen ve güvenlik olaylarını görselleştiren bir izleme paneli." },
  { title: "Şüpheli", line: "hareketleri", emphasis: "tespit et.", body: "Güvenlik olaylarını türlerine ve önem derecelerine göre incele." },
  { title: "Sistemin", line: "arkasındaki", emphasis: "teknolojiler.", body: "CyberPulse'un veri akışını ve kullandığım teknolojileri keşfet." },
];

const modules = [
  { name: "Ağ Trafiği", Icon: Network },
  { name: "Trafik Analizi", detail: "Python / Scapy", logo: "python" },
  { name: "Tehdit Tespiti", Icon: Activity },
  { name: "Veritabanı", detail: "PostgreSQL", logo: "postgresql" },
  { name: "Yönetim Paneli", detail: "Flask", logo: "flask" },
];

// The diagram follows the documented data flow in reading order.
const connections = [
  "M127 189 C127 218 80 226 80 263 S127 312 127 341",
  "M232 412 C289 412 258 326 285 312",
  "M515 219 C540 199 514 118 568 118",
  "M673 189 C673 218 722 226 722 263 S673 312 673 341",
];

function Architecture() {
  return (
    <figure className={styles.architecture} data-companion-moving onPointerMove={(event) => {
      if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--tilt-y", `${((event.clientX - rect.left) / rect.width - 0.5) * 5}deg`);
      event.currentTarget.style.setProperty("--tilt-x", `${(0.5 - (event.clientY - rect.top) / rect.height) * 4}deg`);
    }} onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty("--tilt-x");
      event.currentTarget.style.removeProperty("--tilt-y");
    }}>
      <figcaption className={styles.srOnly}>Sistem mimarisi ve veri akışı</figcaption>
      <svg className={styles.archLinks} viewBox="0 0 800 530" preserveAspectRatio="none" aria-hidden="true">
        {connections.map((d, index) => <g key={d} data-link style={{ "--module": index } as CSSProperties}>
          <path d={d} className={styles.archWire} />
          <path d={d} pathLength="100" className={styles.archSignal} />
        </g>)}
      </svg>
      <ol className={styles.moduleList}>
        {modules.map(({ name, detail, Icon, logo }, index) => (
          <li key={name} style={{ "--module": index } as CSSProperties}>
            <div className={styles.card}>
              {Icon && <Icon className={index === 2 ? styles.heartbeat : styles.moduleIcon} aria-hidden="true" />}
              {logo && <span aria-hidden="true" className={`${styles.moduleIcon} ${styles[logo]}`} />}
              <span><strong>{name}</strong>{detail && <small>{detail}</small>}</span>
            </div>
            {index < modules.length - 1 && <ArrowDown className={styles.connector} aria-hidden="true" size={15} />}
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Capture({ shot, chrome = false }: { shot: ProjectScreenshot; chrome?: boolean }) {
  return (
    <figure className={styles.browser} data-companion-moving>
      {chrome && <div className={styles.chrome} aria-hidden="true"><i /><i /><i /></div>}
      <Image src={shot.src} width={shot.width} height={shot.height} alt={shot.caption.tr}
        unoptimized />
    </figure>
  );
}

function Copy({ index }: { index: number }) {
  const scene = scenes[index];
  return <>
    {index === 0 && <p className={styles.eyebrow}>Bitirme Projesi</p>}
    {index >= 2 && <p className={`${styles.eyebrow} ${styles.sceneEyebrow}`}>CyberPulse</p>}
    <h4 className={index === 0 ? styles.wordmark : undefined}>
      {scene.title}{scene.line && <><br />{scene.line}</>}{index !== 0 && <br />}<span className={index === 2 ? styles.coral : undefined}>{scene.emphasis}</span>
    </h4>
    {index === 0 && <p className={styles.subtitle}>Gerçek Zamanlı IDS/IPS</p>}
    <p className={styles.summary}>{scene.body}</p>
    {index === 0 && <ul className={styles.tags} aria-label="Teknolojiler">
      {["Python", "Scapy", "Flask", "PostgreSQL"].map((name) => <li key={name}>{name}</li>)}
    </ul>}
  </>;
}

export function CyberPulseStory({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const article = root.current;
    if (!article) return;

    function fitLighting() {
      const bounds = article!.getBoundingClientRect();
      article!.style.setProperty("--cyber-left", `${-bounds.left}px`);
      article!.style.setProperty("--cyber-right", `${bounds.right - document.documentElement.clientWidth}px`);
    }
    const resize = new ResizeObserver(fitLighting);
    resize.observe(article);
    resize.observe(document.documentElement);
    fitLighting();

    const media = gsap.matchMedia();
    media.add(desktop, () => {
      const pin = article.querySelector<HTMLElement>("[data-cyber-pin]")!;
      const stage = article.querySelector<HTMLElement>("[data-cyber-stage]")!;
      const copies = gsap.utils.toArray<HTMLElement>("[data-cyber-copy]", stage);
      const bars = gsap.utils.toArray<HTMLElement>("[data-cyber-segment]", pin);
      const analytics = stage.querySelector("[data-analytics]")!;
      const monitor = stage.querySelector("[data-monitor]")!;
      const architecture = stage.querySelector("[data-architecture]")!;
      const warning = article.querySelector("[data-cyber-warning]")!;
      const network = article.querySelector("[data-cyber-light] svg")!;
      const nodes = network.querySelector("[data-alert]")!;
      const steps = architecture.querySelectorAll("li");
      const links = architecture.querySelectorAll("[data-link]");
      const progress = { time: 0 };
      let selected = 0;
      article.dataset.cyberpulseScene = "1";
      gsap.set([...copies.slice(1), monitor, architecture], { autoAlpha: 0 });
      gsap.set(copies.slice(1), { y: 12 });
      gsap.set(analytics, { rotateY: -8, rotateX: 3, scale: 0.97 });
      gsap.set(monitor, { rotateY: -6, y: 17 });
      gsap.set(steps, { opacity: 0.28, y: 8 });
      gsap.set(links, { opacity: 0.15 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: article,
          start: () => `top top+=${parseFloat(getComputedStyle(pin).top)}`,
          end: "bottom bottom",
          scrub: 0.32,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          const next = Math.min(3, Math.floor(progress.time));
          if (next !== selected) {
            selected = next;
            article.dataset.cyberpulseScene = String(next + 1);
          }
        },
      });

      copies.slice(1).forEach((copy, index) => {
        timeline.to(copies[index], { autoAlpha: 0, y: -10, duration: 0.16 }, index + 0.81)
          .to(copy, { autoAlpha: 1, y: 0, duration: 0.22 }, index + 1.01);
      });
      bars.forEach((bar, index) => timeline.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, index));

      timeline.to(progress, { time: 4, duration: 4, ease: "none" }, 0)
        .to(analytics, { rotateY: -4, rotateX: 0, scale: 1, duration: 0.75, ease: "sine.out" }, 0)
        .to(analytics, { autoAlpha: 0, y: -12, duration: 0.27 }, 0.93)
        .to(monitor, { autoAlpha: 1, rotateY: -2, y: 0, duration: 0.43, ease: "power2.out" }, 1.01)
        .to(monitor, { autoAlpha: 0, y: -12, duration: 0.25 }, 1.91)
        .to(analytics, { autoAlpha: 1, rotateY: -1.5, yPercent: 0, y: 0, scale: 1.045, duration: 0.42 }, 2)
        .to(warning, { opacity: 1, duration: 0.53 }, 1.84)
        .to(nodes, { "--alert-mix": "100%", duration: 0.36 }, 1.96)
        .to(analytics, { "--threat-edge": 1, duration: 0.5 }, 1.96)
        .to(warning, { opacity: 0, duration: 0.62 }, 2.8)
        .to(nodes, { "--alert-mix": "0%", duration: 0.42 }, 2.82)
        .to(analytics, { "--threat-edge": 0, duration: 0.41 }, 2.81)
        .to(analytics, { autoAlpha: 0, scale: 0.96, y: -16, duration: 0.3 }, 2.88)
        .to(architecture, { autoAlpha: 1, duration: 0.33 }, 3.04)
        .to(links, { opacity: 1, stagger: 0.085, duration: 0.28 }, 3.14)
        .to(steps, { opacity: 1, y: 0, stagger: 0.075, duration: 0.24, ease: "power2.out" }, 3.1);

      return () => { delete article.dataset.cyberpulseScene; };
    });

    let anchorFrame = 0;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (location.hash === `#${project.slug}` && navigation?.type !== "back_forward") {
      // The two earlier stories settle their desktop heights during hydration.
      anchorFrame = requestAnimationFrame(() => {
        anchorFrame = requestAnimationFrame(() => {
          if (location.hash === `#${project.slug}`) article.scrollIntoView({ block: "start", behavior: "instant" });
        });
      });
    }

    return () => {
      cancelAnimationFrame(anchorFrame);
      resize.disconnect();
      media.revert();
    };
  }, { scope: root, dependencies: [project.slug] });

  return (
    <article id={project.slug} ref={root} className={styles.story} data-cyberpulse-story data-companion-project tabIndex={-1}
      aria-labelledby="cyberpulse-title">
      <h3 id="cyberpulse-title" className={styles.srOnly}>{project.name}</h3>
      <div className={styles.pin} data-cyber-pin>
        <div className={styles.lighting} data-cyber-light aria-hidden="true">
          <div className={styles.warning} data-cyber-warning />
          <CyberPulseNetwork />
        </div>
        <div className={styles.controls} data-companion-moving>
          <ProjectGallery project={project} />
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"
            aria-label="GitHub’da İncele (yeni sekmede açılır)">
            <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
              <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.23.71-1.51-2.5-.28-5.13-1.25-5.13-5.55 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-3.05 0 0 .95-.3 3.09 1.15a10.8 10.8 0 0 1 5.62 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.62.24 2.76.12 3.05.72.79 1.15 1.79 1.15 3.02 0 4.31-2.63 5.26-5.14 5.54.4.35.76 1.04.76 2.09v3.08c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z" />
            </svg>GitHub
          </a>}
        </div>
        <div className={styles.progress} aria-hidden="true">
          {scenes.map(({ title }) => <span key={title}><i data-cyber-segment /></span>)}
        </div>
        <div className={styles.stage} data-cyber-stage>
          <div className={styles.copy}>{scenes.map(({ title }, index) => <div data-cyber-copy={index + 1} data-companion-moving key={title}><Copy index={index} /></div>)}</div>
          <div className={styles.visual}>
            <div className={styles.display}><div data-analytics><Capture shot={cyberPulseShowcase.dashboard} chrome /></div></div>
            <div className={styles.display} data-monitor-frame><div data-monitor><Capture shot={cyberPulseShowcase.overview} /></div></div>
            <div className={styles.diagram} data-architecture><Architecture /></div>
          </div>
        </div>
        <div className={styles.chapters} data-companion-chapters>
          <section><Copy index={0} /><Capture shot={cyberPulseShowcase.dashboard} chrome /></section>
          <section><Copy index={1} /><Capture shot={cyberPulseShowcase.overview} /></section>
          <section><Copy index={2} /><Capture shot={cyberPulseShowcase.dashboard} chrome /></section>
          <section><Copy index={3} /><Architecture /></section>
        </div>
      </div>
    </article>
  );
}
