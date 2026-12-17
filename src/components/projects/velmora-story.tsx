"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { velmoraDesktop, velmoraShowcase as screens, type Project, type ProjectScreenshot } from "@/data/projects";
import { ProjectGallery } from "./project-gallery";
import { ScreenshotImage } from "./screenshot-image";
import styles from "./velmora-story.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const desktop = "(min-width: 950px) and (min-height: 650px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const scenes = [
  { name: "Tanıtım", heading: "VELMORA", text: "Mobil alışveriş deneyimini ve web tabanlı yönetim panelini bir araya getiren e-ticaret projesi." },
  { name: "Mobil uygulama", heading: "Mobil alışveriş deneyimi.", text: "Ürün keşfi, favoriler, ürün seçenekleri, sepet ve sipariş süreçlerini bir araya getiren mobil uygulama." },
  { name: "Cihaz geçişi", heading: "Mağazadan yönetime.", text: "Mobil alışveriş deneyimi ve web yönetim paneli, VELMORA’nın iki ayrı arayüzünü oluşturuyor." },
  { name: "Yönetim paneli", heading: "Web yönetim paneli.", text: "Ürün, koleksiyon ve sipariş süreçlerinin yönetilebildiği web tabanlı yönetim arayüzü." },
  { name: "Ürün özeti", heading: "VELMORA", text: "" },
] as const;
const mobileFeatures = ["Türkçe ve İngilizce dil desteği", "Ürün ve kategori keşfi", "Favoriler ve sepet yönetimi"];
const adminFeatures = ["Satış ve sipariş analizi", "Ürün kataloğu yönetimi"];
const shopping = [
  { label: "Ürün", screen: screens.product }, { label: "Sepet", screen: screens.bag },
];
const management = [
  { label: "Genel bakış", screen: velmoraDesktop.analytics }, { label: "Ürünler", screen: velmoraDesktop.products },
];
const phoneScreens = [screens.home, ...shopping.map(({ screen }) => screen)];
const laptopScreens = management.map(({ screen }) => screen);
const sceneStarts = [0, 0.93, 1.92, 2.92, 3.94];

function Device({ type, images, decorative }: {
  type: "phone" | "laptop";
  images: readonly ProjectScreenshot[];
  decorative?: boolean;
}) {
  const display = (
    <div className={styles.display}>
      {images.map((image, i) => (
        <ScreenshotImage key={image.src} src={image.src} alt={decorative ? "" : image.caption.tr} fill
          data-screen={i} {...(type === "phone" ? {
            rendition: "velmora-phone" as const,
            sizes: decorative ? "248px" : "(max-width: 600px) 40vw, 200px",
          } : {})} />
      ))}
    </div>
  );

  return (
    <div className={type === "phone" ? styles.phone : styles.laptop} data-device={type} data-companion-moving
      aria-hidden={decorative || undefined}>
      {type === "phone" ? display : (
        <>
          <div className={styles.lid}>{display}</div>
          <div className={styles.keyboard} aria-hidden="true"><i /><b /></div>
        </>
      )}
    </div>
  );
}

function Screens({ type, options }: {
  type: "phone" | "laptop";
  options: readonly { label: string; screen: ProjectScreenshot }[];
}) {
  const [index, setIndex] = useState(0);
  return (
    <div className={styles.screenPicker}>
      <Device type={type} images={[options[index].screen]} />
      <div className={styles.screenControls} role="group" aria-label="Ekran görüntüleri">
        {options.map(({ label }, i) => (
          <button type="button" key={label} aria-pressed={index === i} onClick={() => setIndex(i)}>{label}</button>
        ))}
      </div>
    </div>
  );
}

function SceneCopy({ index, project, number = index + 1 }: { index: number; project: Project; number?: number }) {
  const scene = scenes[index];
  const features = index === 1 ? mobileFeatures : index === 3 ? adminFeatures : null;
  return (
    <>
      <p className={styles.kicker}>{String(number).padStart(2, "0")} <span /> {scene.name}</p>
      <h4 className={index === 0 || index === 4 ? styles.wordmark : undefined}>{scene.heading}</h4>
      {index === 0 && <p className={styles.category}>Mobil E-Ticaret Uygulaması &amp; Web Yönetim Paneli</p>}
      {scene.text && <p className={styles.summary}>{scene.text}</p>}
      {features && <ul className={styles.features}>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>}
      {index === 4 && (
        <>
          <ul className={styles.stack} aria-label="Teknolojiler">
            {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
          <p className={styles.status}>{project.demoStatus.tr}</p>
        </>
      )}
    </>
  );
}

export function VelmoraStory({ project }: { project: Project }) {
  const article = useRef<HTMLElement>(null);

  useGSAP(() => {
    const root = article.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add(desktop, () => {
      const film = root.querySelector<HTMLElement>("[data-film]");
      const pin = root.querySelector<HTMLElement>("[data-film-pin]");
      const phone = film?.querySelector("[data-device=phone]");
      const laptop = film?.querySelector("[data-device=laptop]");
      const laptopAnchor = laptop?.parentElement;
      const glow = film?.querySelector("[data-light]");
      const progress = root.querySelector<HTMLElement>("[data-progress]");
      const count = root.querySelector("[data-scene-count]");
      if (!film || !pin || !phone || !laptop || !laptopAnchor || !glow || !progress || !count) return;

      const copies = [...film.querySelectorAll<HTMLElement>("[data-scene-copy]")];
      const phoneFrames = [...phone.querySelectorAll("[data-screen]")];
      const laptopFrames = [...laptop.querySelectorAll("[data-screen]")];
      const state = { time: 0 };
      let selected = 0;
      root.dataset.velmoraScene = "1";

      gsap.set(laptopAnchor, { "--laptop-scale": 0.66 });
      gsap.set(laptop, { opacity: 0, force3D: false, xPercent: 9, yPercent: 16, rotateY: -31, rotateX: 12 });
      gsap.set(phone, { opacity: 0.66, yPercent: 13, rotateY: -17, rotateX: 8 });
      gsap.set(copies.slice(1), { autoAlpha: 0, y: 16 });
      copies.slice(1).forEach((copy) => copy.setAttribute("aria-hidden", "true"));
      gsap.set([...phoneFrames.slice(1), ...laptopFrames.slice(1)], { opacity: 0 });
      gsap.set(progress, { scaleX: 0 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: () => `top top+=${parseFloat(getComputedStyle(pin).top) || 0}`,
          end: "bottom bottom",
          scrub: 0.28,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          let next = 0;
          while (next < sceneStarts.length - 1 && state.time >= sceneStarts[next + 1]) next++;
          if (next === selected) return;
          selected = next;
          root.dataset.velmoraScene = String(next + 1);
          count.textContent = `${String(next + 1).padStart(2, "0")} / 05`;
          copies.forEach((copy, i) => copy.setAttribute("aria-hidden", String(i !== next)));
        },
      });

      function crossfade(frames: Element[], from: number, to: number, start: number) {
        const duration = 0.18;
        timeline.set(frames[from], { zIndex: 0 }, start)
          .set(frames[to], { zIndex: 1 }, start)
          .to(frames[to], { opacity: 1, duration, ease: "power1.inOut" }, start)
          .set(frames[from], { opacity: 0 }, start + duration);
      }

      sceneStarts.slice(1).forEach((start, i) => {
        timeline.to(copies[i], { autoAlpha: 0, y: -10, duration: 0.14, ease: "power1.in" }, start - 0.15)
          .to(copies[i + 1], { autoAlpha: 1, y: 0, duration: 0.20, ease: "power1.out" }, start + 0.01);
      });

      timeline.to(state, { time: 5, duration: 5, ease: "none" }, 0)
        .to(progress, { scaleX: 1, duration: 5, ease: "none" }, 0)
        .to(phone, { opacity: 1, yPercent: 0, rotateX: 0, rotateY: -7, duration: 0.58, ease: "power2.out" }, 0)
        .to(phone, { rotateY: 0, duration: 0.38, ease: "power1.inOut" }, 0.6)
        .to(phone, { scale: 0.52, xPercent: 111, yPercent: 24, rotateY: -9, duration: 0.7, ease: "power2.inOut" }, 1.8)
        .to(laptop, { opacity: 1, xPercent: -5, yPercent: 0, rotateX: 0, rotateY: 0, duration: 0.7, ease: "power2.out" }, 1.96)
        .to(laptopAnchor, { "--laptop-scale": 0.94, duration: 0.7, ease: "power2.out" }, 1.96)
        .to(glow, { opacity: 0.72, duration: 0.55 }, 1.96)
        .to(phone, { opacity: 0, yPercent: 29, duration: 0.35 }, 2.8)
        .to(laptop, { xPercent: -5.5, duration: 0.42, ease: "power2.inOut" }, 2.81)
        .to(laptopAnchor, { "--laptop-scale": 1.1, duration: 0.42, ease: "power2.inOut" }, 2.81)
        .to(laptop, { xPercent: -6, duration: 0.49, ease: "power2.inOut" }, 3.9)
        .to(laptopAnchor, { "--laptop-scale": 0.92, duration: 0.49, ease: "power2.inOut" }, 3.9)
        .to(phone, { opacity: 1, xPercent: 118, yPercent: 31, duration: 0.46, ease: "power2.out" }, 3.98)
        .to(glow, { opacity: 1, duration: 0.62 }, 3.98);
      crossfade(phoneFrames, 0, 1, 0.99);
      crossfade(phoneFrames, 1, 2, 1.43);
      crossfade(phoneFrames, 2, 0, 3.5);
      crossfade(laptopFrames, 0, 1, 3.55);
      crossfade(laptopFrames, 1, 0, 3.95);

      return () => {
        delete root.dataset.velmoraScene;
        count.textContent = "01 / 05";
        copies.forEach((copy) => copy.removeAttribute("aria-hidden"));
      };
    });
    return () => media.revert();
  }, { scope: article });

  return (
    <article ref={article} id={project.slug} data-velmora data-companion-project className={styles.story} tabIndex={-1} aria-labelledby="velmora-title">
      <h3 id="velmora-title" className={styles.srOnly}>{project.name}</h3>
      <div className={styles.pin} data-film-pin>
        <div className={styles.toolbar} data-companion-moving>
          <div className={styles.indicator} aria-hidden="true">
            <div className={styles.track}><i data-progress /></div>
            <span data-scene-count>01 / 05</span>
          </div>
          <ProjectGallery project={project} />
        </div>
        <div className={styles.film} data-film>
          <div className={styles.glow} data-light />
          <div className={styles.copy}>
            {scenes.map((scene, i) => (
              <div key={scene.name} data-scene-copy={i + 1} data-companion-moving>
                <SceneCopy index={i} project={project} />
              </div>
            ))}
          </div>
          <div className={styles.visual}>
            <div className={styles.laptopAnchor}><Device type="laptop" images={laptopScreens} decorative /></div>
            <div className={styles.phoneAnchor}><Device type="phone" images={phoneScreens} decorative /></div>
          </div>
        </div>
        <div className={styles.chapters} data-chapters data-companion-chapters>
          <section>
            <SceneCopy index={0} project={project} />
            <Device type="phone" images={[screens.home]} />
          </section>
          <section>
            <SceneCopy index={1} project={project} />
            <Screens type="phone" options={shopping} />
          </section>
          <section>
            <SceneCopy index={3} project={project} number={3} />
            <Screens type="laptop" options={management} />
          </section>
          <section>
            <SceneCopy index={4} project={project} number={4} />
            <div className={styles.duet}>
              <Device type="laptop" images={[velmoraDesktop.analytics]} />
              <Device type="phone" images={[screens.home]} />
            </div>
          </section>
        </div>
      </div>
      <noscript><style>{`#velmora { height: auto } #velmora [data-film-pin] { position: relative; height: auto } #velmora [data-chapters] { display: block } #velmora [data-film] { display: none }`}</style></noscript>
    </article>
  );
}
