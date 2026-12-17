import { Mail, MapPin } from "lucide-react";
import { CvDownload } from "@/components/cv-download";
import { SocialLinks } from "@/components/social-links";
import { SectionReveal } from "./section-reveal";
import { ContactAtmosphere } from "./contact-atmosphere";
import { ContactCard } from "./contact-card";
import styles from "./contact.module.css";

const email = "sudegungor2001@gmail.com";

export function Contact() {
  return (
    <section id="contact" className={styles.section} aria-labelledby="home-contact" data-companion-wink>
      <ContactAtmosphere />
      <div className={styles.layout}>
        <SectionReveal className={styles.content} companionObstacle={false}>
          <div className={styles.intro} data-section-reveal>
            <p className={styles.label} data-companion-text>İLETİŞİM</p>
            <h2 id="home-contact" data-companion-text>Birlikte <span>çalışalım.</span></h2>
            <p className={styles.description} data-companion-text>Yeni iş fırsatlarına, freelance projelere ve iş birliklerine açığım. Benimle iletişime geçebilirsiniz.</p>
            <p className={styles.location} data-companion-text><MapPin size={16} aria-hidden="true" /> Ankara, Türkiye</p>
          </div>
          <div className={styles.cardArea}>
            <div className={styles.dock} data-companion-dock aria-hidden="true" />
            <ContactCard email={email}>
              <div className={styles.actions}>
                <a className={styles.email} href={`mailto:${email}`}>
                  E-posta Gönder <Mail size={18} aria-hidden="true" />
                </a>
                <CvDownload />
              </div>
              <SocialLinks className={styles.socials} showLabels />
            </ContactCard>
          </div>
        </SectionReveal>
        <div className={styles.rail} data-companion-space="0.52" aria-hidden="true" />
      </div>
    </section>
  );
}
