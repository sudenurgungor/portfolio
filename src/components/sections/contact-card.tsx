"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import styles from "./contact.module.css";

const fineMotion = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function ContactCard({ email, children }: { email: string; children: ReactNode }) {
  const [feedback, setFeedback] = useState<"copied" | "failed" | "">("");
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  async function copyEmail() {
    clearTimeout(feedbackTimer.current);
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("copied");
    } catch {
      setFeedback("failed");
    }
    feedbackTimer.current = setTimeout(() => setFeedback(""), 3800);
  }

  function reflect(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || !window.matchMedia(fineMotion).matches) return;
    const surface = event.currentTarget;
    const box = surface.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    surface.style.setProperty("--reflection-x", `${x * 100}%`);
    surface.style.setProperty("--reflection-y", `${y * 100}%`);
    surface.style.setProperty("--tilt-x", `${(0.5 - y) * 4}deg`);
    surface.style.setProperty("--tilt-y", `${(x - 0.5) * 4}deg`);
    surface.setAttribute("data-reflecting", "");
  }

  function resetReflection(event: PointerEvent<HTMLDivElement>) {
    const surface = event.currentTarget;
    surface.removeAttribute("data-reflecting");
    for (const property of ["--reflection-x", "--reflection-y", "--tilt-x", "--tilt-y"]) {
      surface.style.removeProperty(property);
    }
  }

  return (
    <div className={styles.cardTarget} data-companion-obstacle data-section-reveal
      onPointerMove={reflect} onPointerLeave={resetReflection} onPointerCancel={resetReflection}>
      <div className={styles.card}>
        <div className={styles.addressRow}>
          <p className={styles.address}>{email}</p>
          <button className={styles.copy} type="button" aria-label="E-posta adresini kopyala" onClick={copyEmail}>
            {feedback === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
          </button>
        </div>
        <p className={styles.feedback} role="status">
          {feedback === "copied" && "Kopyalandı!"}
          {feedback === "failed" && "Kopyalanamadı. Adresi seçip kopyalayabilirsiniz."}
        </p>
        {children}
      </div>
    </div>
  );
}
