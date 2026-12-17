import type { Metadata } from "next";
import { ArrowDown, ArrowUp, ArrowUpRight, Code2, Layers3, Smartphone } from "lucide-react";
import { RobotScene } from "@/components/three/robot-scene";
import styles from "./preview.module.css";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: "Yapay zekâ asistanı",
  description: "sude. için geliştirilen etkileşimli 3D asistan konsepti.",
};

const services = [
  { title: "Web geliştirme", description: "Hızlı, erişilebilir web siteleri ve ürün arayüzleri.", icon: Code2 },
  { title: "Mobil uygulamalar", description: "iOS ve Android için iş akışına uygun mobil deneyimler.", icon: Smartphone },
  { title: "Özel yazılım", description: "Tekrarlayan işleri azaltan araçlar ve entegrasyonlar.", icon: Layers3 },
];

const projects = [
  { title: "Stok ve sipariş paneli", category: "Operasyon", description: "Mağaza ekibinin stok durumunu, bekleyen siparişleri ve teslimatları tek ekranda görebileceği bir yönetim paneli." },
  { title: "Randevu uygulaması", category: "Mobil deneyim", description: "Uygun saatleri keşfetme, randevu oluşturma ve hatırlatma adımlarını bir araya getiren yalın bir mobil akış." },
];

function PreviewSections() {
  return (
    <>
      <section id="services" className={styles.portfolioSection} aria-labelledby="services-title">
        <div className={styles.sectionLayout}>
          <div className={styles.sectionContent} data-companion-obstacle>
            <p className={styles.kicker}>Hizmetler</p>
            <h2 id="services-title">İhtiyaca uygun yazılım.</h2>
            <div className={styles.serviceGrid}>
              {services.map(({ title, description, icon: Icon }) => (
                <article key={title} className={styles.card}>
                  <Icon size={22} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
            <a className={styles.textLink} href="#projects">Örnek projelere göz at <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <div data-companion-space="0.45" aria-hidden="true" />
        </div>
      </section>
      <section id="projects" className={styles.portfolioSection} aria-labelledby="projects-title">
        <div className={styles.sectionLayout}>
          <div className={styles.sectionContent} data-companion-obstacle>
            <p className={styles.kicker}>Projeler</p>
            <h2 id="projects-title">Örnek proje çalışmaları.</h2>
            <div className={styles.projectGrid}>
              {projects.map(({ title, category, description }) => (
                <article key={title} className={`${styles.card} ${styles.projectCard}`}>
                  <p className={styles.category}>{category}</p>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
          <div data-companion-space="0.61" aria-hidden="true" />
        </div>
      </section>
      <section id="about" className={styles.portfolioSection} aria-labelledby="about-title">
        <div className={styles.sectionLayout}>
          <div className={styles.sectionContent} data-companion-obstacle>
            <p className={styles.kicker}>Hakkımda</p>
            <h2 id="about-title">Merhaba, ben Sude.</h2>
            <p className={styles.sectionCopy}>
              Tasarım ve yazılımı bir araya getirerek web siteleri, mobil uygulamalar ve işletmelere özel dijital ürünler geliştiriyorum.
              Bir projeye önce kullanıcıların neye ihtiyaç duyduğunu ve ekibin işi nasıl yürüttüğünü anlayarak başlıyorum.
            </p>
            <a className={styles.textLink} href="#contact">İletişim bölümüne geç <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
          <div data-companion-space="0.43" aria-hidden="true" />
        </div>
      </section>
      <section id="contact" className={styles.portfolioSection} aria-labelledby="contact-title">
        <div className={styles.sectionLayout}>
          <div className={styles.sectionContent} data-companion-obstacle>
            <p className={styles.kicker}>İletişim</p>
            <h2 id="contact-title">Bir fikrin mi var?</h2>
            <p className={styles.sectionCopy}>Proje görüşmesi için fikrini, hedefini ve varsa zaman planını birkaç cümleyle özetle.</p>
            <details className={styles.brief}>
              <summary>Proje özetine neler eklenebilir?</summary>
              <ul>
                <li>Çözmek istediğin sorun ve hedef kitlen</li>
                <li>Öncelikli özellikler ve benzer örnekler</li>
                <li>Tahmini takvim ve bütçe aralığı</li>
              </ul>
            </details>
            <a className={styles.textLink} href="#home">Başa dön <ArrowUp size={16} aria-hidden="true" /></a>
          </div>
          <div data-companion-space="0.54" aria-hidden="true" />
        </div>
      </section>
    </>
  );
}

export default function ThreeTestPage() {
  return (
    <main className={styles.page}>
      <RobotScene sections={<PreviewSections />}>
        <p className={styles.kicker}>sude. / Tasarım stüdyosu</p>
        <h1 id="hero-title">Yapay zekâ <span>asistanı.</span></h1>
        <p className={styles.description}>
          Bakışını takip eden, selamına karşılık veren etkileşimli bir dijital yol arkadaşı.
        </p>
      </RobotScene>
    </main>
  );
}
