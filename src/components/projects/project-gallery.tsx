"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Project } from "@/data/projects";
import styles from "./projects.module.css";

export function ProjectGallery({ project }: { project: Project }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const count = project.gallery.length;
  const screenshot = index === null ? undefined : project.gallery[index];
  const titleId = `${project.slug}-gallery-title`;

  function open() {
    dialog.current?.showModal();
    setIndex(0);
    closeButton.current?.focus();
  }

  function change(step: number) {
    setIndex((current) => current === null ? null : (current + step + count) % count);
  }

  function navigate(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || count < 2) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      change(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.pointerType !== "touch" || count < 2) return;
    swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (start?.id !== event.pointerId) return;
    swipe.current = null;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) >= 44 && Math.abs(x) > Math.abs(y) * 1.4) change(x < 0 ? 1 : -1);
  }

  return (
    <>
      <button ref={trigger} type="button" className={styles.open} aria-haspopup="dialog" onClick={open}>
        Projeyi İncele <ArrowUpRight size={18} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onKeyDown={navigate}
        onClose={() => { swipe.current = null; setIndex(null); trigger.current?.focus({ preventScroll: true }); }}>
        <div className={styles.dialogHeader}>
          <h3 id={titleId}>{project.name} ekran görüntüleri</h3>
          <button ref={closeButton} type="button" className={styles.iconButton} aria-label="Galeriyi kapat"
            onClick={() => dialog.current?.close()}>
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        {screenshot && (
          <figure className={styles.galleryFigure}>
            <div className={styles.galleryImage} onPointerDown={startSwipe} onPointerUp={finishSwipe}
              onLostPointerCapture={(event) => { if (swipe.current?.id === event.pointerId) swipe.current = null; }}>
              <Image key={screenshot.src} src={screenshot.src} width={screenshot.width} height={screenshot.height}
                alt={screenshot.caption.tr}
                loading="eager" unoptimized />
            </div>
            <figcaption className={styles.caption} aria-live="polite" aria-atomic="true">
              <span>{screenshot.caption.tr}</span>
              <span>{(index ?? 0) + 1} / {count}</span>
            </figcaption>
          </figure>
        )}
        {count > 1 && (
          <div className={styles.galleryActions}>
            <button className={styles.galleryButton} type="button" onClick={() => change(-1)}>
              <ArrowLeft size={17} aria-hidden="true" /> Önceki
            </button>
            {screenshot && (
              <a className={styles.original} href={screenshot.src} target="_blank" rel="noopener noreferrer"
                aria-label="Ekran görüntüsünü tam boyut aç (yeni sekme)">
                Tam boyut <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            )}
            <button className={styles.galleryButton} type="button" onClick={() => change(1)}>
              Sonraki <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
