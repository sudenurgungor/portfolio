import { ArrowUp } from "lucide-react";
import { CopyrightYear } from "./copyright-year";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  const year = new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Europe/Istanbul" }).format(new Date());

  return (
    <footer className={styles.footer} data-companion-obstacle>
      <div className={styles.layout}>
        <a className={styles.wordmark} href="#home" aria-label="sude. · Ana sayfaya dön">sude<span>.</span></a>
        <p className={styles.copyright}>© <CopyrightYear initialYear={year} /> Sude Güngör. Tüm hakları saklıdır.</p>
        <a className={styles.top} href="#home">Yukarı Dön <ArrowUp size={17} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
