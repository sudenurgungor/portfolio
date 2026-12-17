import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ProjectsSection } from "@/components/projects/featured-project";
import { SocialLinks } from "@/components/social-links";
import { RobotScene } from "@/components/three/robot-scene";
import { About } from "./about";
import { Contact } from "./contact";
import { Experience } from "./experience";
import { HeroBackdrop, MagneticLink } from "./hero-interactions";
import { Technologies } from "./technologies";
import styles from "./hero.module.css";

function PortfolioSections() {
  return (
    <>
      <About />
      <ProjectsSection />
      <Technologies />
      <Experience />
      <Contact />
    </>
  );
}

export function Hero() {
  return (
    <div className={styles.home}>
      <RobotScene
        sections={<PortfolioSections />}
        backdrop={<HeroBackdrop />}
        heroEnergy
        stageOverlay={
          <>
            <svg className={styles.fallbackRing} viewBox="0 0 480 480" aria-hidden="true">
              <g fill="none" stroke="currentColor">
                <path d="M240 39C301 24 359 57 388 105S460 200 437 257 396 359 344 397 210 449 146 415 43 339 38 260 54 134 119 87 181 44 240 39Z" />
                <path d="M239 49C298 40 347 61 377 112S448 196 425 253 384 352 335 385 212 439 152 401 60 331 51 259 71 140 131 96 181 55 239 49Z" opacity=".64" />
                <path d="M237 61C294 49 339 68 369 118S430 197 412 252 374 342 327 375 214 422 158 392 73 325 63 257 80 147 138 107 181 72 237 61Z" opacity=".4" />
              </g>
            </svg>
            <p className={styles.availability}><span aria-hidden="true" />Yeni fırsatlara açığım</p>
          </>
        }
        footer={
          <a className={styles.scroll} href="#about">
            <ArrowDown size={15} aria-hidden="true" />
            <span>Aşağı kaydır</span>
          </a>
        }
        classNames={{
          hero: styles.hero,
          layout: styles.layout,
          intro: styles.intro,
          stage: styles.stage,
          footer: styles.footer,
          controls: styles.controls,
          flight: styles.flight,
        }}
      >
        <div className={styles.identity}>
          <p className={styles.eyebrow}>SUDE GÜNGÖR — YAZILIM MÜHENDİSİ</p>
        </div>
        <h1 className={styles.headline} id="hero-title">
          <span>Fikirleri dijital</span>{" "}
          <span>deneyimlere</span>{" "}
          <span>dönüştürüyorum.</span>
        </h1>
        <p className={styles.description}>
          Web ve mobil uygulamalar geliştiriyorum. Backend sistemleri, modern arayüzler ve kullanıcı deneyimi üzerine çalışıyorum.
        </p>
        <div className={styles.actions}>
          <MagneticLink />
          <a className={styles.secondary} href="#about">
            Hakkımda <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <SocialLinks className={styles.socials} />
      </RobotScene>
    </div>
  );
}
