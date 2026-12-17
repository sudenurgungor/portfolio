"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP);

export function SectionReveal({ className, children, companionObstacle = true }: {
  className: string;
  children: ReactNode;
  companionObstacle?: boolean;
}) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", (context) => {
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
        if (!visible.length) return;

        visible.forEach((element) => observer.unobserve(element));
        context.add(() => {
          gsap.set(visible, { attr: { "data-section-entered": "true" } });
          gsap.from(visible, {
            opacity: 0.45,
            y: 8,
            duration: 0.5,
            stagger: 0.055,
            ease: "power2.out",
            clearProps: "opacity,transform",
          });
        });
      }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });

      scope.current?.querySelectorAll("[data-section-reveal]").forEach((element) => observer.observe(element));
      return () => observer.disconnect();
    });
    return () => media.revert();
  }, { scope });

  return <div ref={scope} className={className} data-companion-obstacle={companionObstacle || undefined}>{children}</div>;
}
