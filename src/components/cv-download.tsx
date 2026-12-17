import { Download } from "lucide-react";
import styles from "./cv-download.module.css";

const filename = "Sude_Gungor_CV.pdf";

export function CvDownload() {
  return (
    <a className={styles.link} href={`/cv/${filename}`} download={filename}>
      CV&apos;mi İndir <Download size={17} aria-hidden="true" />
    </a>
  );
}
