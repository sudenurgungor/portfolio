import { MapPin } from "lucide-react";
import { CvDownload } from "@/components/cv-download";
import { SocialLinks } from "@/components/social-links";
import { AboutConstellation, AboutSky } from "./about-sky";
import { SectionReveal } from "./section-reveal";
import styles from "./about.module.css";

export function About() {
  return (
    <section id="about" className={styles.section} aria-labelledby="home-about">
      <AboutSky />
      <div className={styles.layout}>
        <SectionReveal className={styles.content} companionObstacle={false}>
          <div className={styles.identity} data-companion-obstacle>
            <AboutConstellation />
            <p className={styles.label}>HAKKIMDA</p>
            <h2 id="home-about" data-section-reveal>Merhaba, ben <span>Sude Güngör.</span></h2>
            <p className={styles.role} lang="en">Software Engineer</p>
            <p className={styles.location}><MapPin size={16} aria-hidden="true" /> Ankara, Türkiye</p>
          </div>

          <div className={styles.biography} data-about-panel data-section-reveal data-companion-obstacle>
            <p>Yazılım mühendisliği mezunuyum. Özellikle <strong>Python</strong> ile <strong>backend</strong> geliştirme ve veritabanı sistemleri üzerine kendimi geliştiriyorum.</p>
            <p>Web ve mobil uygulamalar geliştirerek farklı teknolojilerle çalışma fırsatı buldum. Projelerimde kullanıcı ihtiyaçlarını anlamaya, işlevsel çözümler üretmeye ve yeni teknolojiler öğrenmeye odaklanıyorum.</p>
            <p><strong>Labris Networks</strong>&apos;teki stajım sırasında Linux sistemleri, ağ güvenliği ve web uygulama güvenliği alanlarında deneyim kazandım.</p>
            <p>Öğrenmeye devam edebileceğim, deneyimli ekiplerle çalışabileceğim ve katkı sağlayabileceğim yeni fırsatlara açığım.</p>
          </div>

          <div className={styles.links} data-companion-obstacle>
            <SocialLinks className={styles.socials} />
            <CvDownload />
          </div>
        </SectionReveal>
        <div className={styles.rail} data-companion-space="0.51" aria-hidden="true" />
      </div>
    </section>
  );
}
