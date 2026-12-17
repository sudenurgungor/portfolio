"use client";

import Image from "next/image";
import type { PointerEvent } from "react";
import type { ProjectScreenshot } from "@/data/projects";
import styles from "./projects.module.css";

const fineMotion = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

type ShowcaseImages = {
  dashboard: ProjectScreenshot;
} & (
  { home: ProjectScreenshot; product: ProjectScreenshot } |
  { booking: ProjectScreenshot } |
  { overview: ProjectScreenshot }
);

function BrowserFrame({ screen, className, sizes, showChrome = true }: {
  screen: ProjectScreenshot;
  className: string;
  sizes: string;
  showChrome?: boolean;
}) {
  return (
    <div className={className}>
      {showChrome && <div className={styles.browserBar} aria-hidden="true"><span /><span /><span /></div>}
      <Image src={screen.src} width={screen.width} height={screen.height} alt={screen.caption.tr} sizes={sizes} />
    </div>
  );
}

export function ProjectShowcase(props: ShowcaseImages) {
  function move(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || !window.matchMedia(fineMotion).matches) return;
    const stage = event.currentTarget;
    const { left, top, width, height } = stage.getBoundingClientRect();
    stage.style.setProperty("--drift-x", `${((event.clientX - left) / width - 0.5) * 10}px`);
    stage.style.setProperty("--drift-y", `${((event.clientY - top) / height - 0.5) * 8}px`);
  }

  function reset(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.removeProperty("--drift-x");
    event.currentTarget.style.removeProperty("--drift-y");
  }

  if ("booking" in props) {
    return (
      <figure className={`${styles.showcase} ${styles.appShowcase}`} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
        <BrowserFrame screen={props.dashboard} className={`${styles.browser} ${styles.appDashboard}`} sizes="(max-width: 820px) 82vw, 590px" />
        <BrowserFrame screen={props.booking} className={`${styles.browser} ${styles.appBooking}`} sizes="(max-width: 820px) 51vw, 360px" />
      </figure>
    );
  }

  if ("overview" in props) {
    return (
      <figure className={`${styles.showcase} ${styles.cyberShowcase}`} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
        <BrowserFrame screen={props.dashboard} className={`${styles.browser} ${styles.cyberDashboard}`} sizes="(max-width: 820px) 84vw, 610px" />
        <BrowserFrame screen={props.overview} className={`${styles.browser} ${styles.cyberOverview}`} sizes="(max-width: 820px) 52vw, 380px" showChrome={false} />
      </figure>
    );
  }

  const { home, product, dashboard } = props;
  return (
    <figure className={styles.showcase} onPointerMove={move} onPointerLeave={reset} onPointerCancel={reset}>
      <BrowserFrame screen={dashboard} className={styles.browser} sizes="(max-width: 820px) 54vw, 390px" />
      <div className={styles.phoneHome}>
        <Image src={home.src} width={home.width} height={home.height} alt={home.caption.tr}
          sizes="(max-width: 820px) 23vw, 160px" />
      </div>
      <div className={styles.phoneProduct}>
        <Image src={product.src} width={product.width} height={product.height} alt={product.caption.tr}
          sizes="(max-width: 820px) 23vw, 160px" />
      </div>
    </figure>
  );
}
