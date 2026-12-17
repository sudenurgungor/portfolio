import { Download } from "lucide-react";
import styles from "./cv-download.module.css";

const downloads = [
  { lang: "tr", label: "Türkçe CV", action: "Türkçe CV indir (PDF)", filename: "Sude_Gungor_CV_TR.pdf" },
  { lang: "en", label: "English CV", action: "Download English CV (PDF)", filename: "Sude_Gungor_CV_EN.pdf" },
];

export function CvDownload() {
  return (
    <div className={styles.downloads}>
      {downloads.map(({ lang, label, action, filename }) => (
        <a
          key={lang}
          className={styles.link}
          href={`/cv/${filename}`}
          download={filename}
          lang={lang}
          hrefLang={lang}
          aria-label={action}
        >
          {label} <Download size={17} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
