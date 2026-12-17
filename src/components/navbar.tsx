"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  { label: "Ana Sayfa", href: "#home" },
  { label: "Hakkımda", href: "#about" },
  { label: "Projeler", href: "#projects" },
  { label: "Teknolojiler", href: "#technologies" },
  { label: "Deneyim", href: "#experience" },
];
const contact = "#contact";
const linkStyle = "relative text-sm font-medium text-muted transition-colors hover:text-primary aria-[current=location]:text-foreground";
const contactStyle = "items-center gap-2 rounded-full bg-violet-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-violet-800 aria-[current=location]:ring-1 aria-[current=location]:ring-primary aria-[current=location]:ring-offset-2 aria-[current=location]:ring-offset-background";

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState("#home");
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = (href: string) => active === href ? "location" : undefined;

  useEffect(() => {
    const main = document.querySelector("main");
    const targets = new Set([...navLinks.map(({ href }) => href), contact]);
    const sections = [...(main?.querySelectorAll("section[id]") ?? [])]
      .filter(({ id }) => targets.has(`#${id}`));
    let frame = 0;
    let offsets: number[] = [];
    let readingOffset = 0;
    let scrollEnd = 0;
    let previous = "";
    const update = () => {
      frame = 0;
      // Use a reading line below the fixed header so adjacent sections
      // cannot outvote a shorter section that the visitor just reached.
      const scroll = window.scrollY;
      const readingLine = scroll + readingOffset;
      let section = sections.at(0);
      for (let index = 0; index < offsets.length; index++) {
        if (offsets[index] > readingLine) break;
        section = sections[index];
      }
      if (scroll > 0 && scroll >= scrollEnd - 2) section = sections.at(-1);
      const hash = section ? `#${section.id}` : "";
      if (hash !== previous) setActive(hash);
      previous = hash;
    };
    const requestUpdate = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    const measure = () => {
      const root = document.documentElement;
      const headerBottom = bar.current?.getBoundingClientRect().bottom ?? 0;
      readingOffset = headerBottom + Math.min((root.clientHeight - headerBottom) * 0.28, 180);
      scrollEnd = root.scrollHeight - root.clientHeight;
      offsets = sections.map((item) => item.getBoundingClientRect().top + window.scrollY);
      requestUpdate();
    };
    const observer = new ResizeObserver(measure);
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    measure();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);

  function closeMenu() {
    setIsOpen(false);
    // Let a section link's native hash navigation finish moving focus first.
    window.requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      closeMenu();
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [isOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <nav ref={bar} aria-label="Ana gezinme" className="mx-auto flex h-20 w-[calc(100%_-_2_*_var(--portfolio-gutter))] max-w-[var(--portfolio-width)] items-center justify-between">
        <a href="#home" className="text-3xl font-bold tracking-tighter">
          sude<span className="text-primary">.</span>
        </a>

        <div className="hidden items-center gap-4 whitespace-nowrap md:flex lg:gap-8">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} aria-current={current(link.href)}
              className={`${linkStyle} after:absolute after:inset-x-0 after:-bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform aria-[current=location]:after:scale-x-100 motion-reduce:after:transition-none`}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a href={contact} aria-current={current(contact)} className={`${contactStyle} hidden md:inline-flex`}>
            İletişime Geç <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <button ref={trigger} type="button" onClick={() => isOpen ? closeMenu() : setIsOpen(true)}
            aria-label={isOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={isOpen} aria-controls="mobile-menu"
            className="rounded-full border border-border p-3 md:hidden"
          >
            {isOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <nav id="mobile-menu" aria-label="Mobil gezinme" hidden={!isOpen}
        className="max-h-[calc(100dvh_-_5rem)] overflow-y-auto border-t border-border bg-background px-[var(--portfolio-gutter)] py-4 md:hidden"
      >
        <div className="flex flex-col gap-1">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={closeMenu} aria-current={current(link.href)}
              className={`${linkStyle} flex min-h-11 items-center border-l-2 border-transparent px-3 aria-[current=location]:border-primary`}
            >
              {link.label}
            </a>
          ))}
          <a href={contact} onClick={closeMenu} aria-current={current(contact)} className={`${contactStyle} mt-2 flex min-h-11 justify-center`}>
            İletişime Geç <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </nav>
    </header>
  );
}
