import { ArrowUpRight } from "lucide-react";
import { socialUrls } from "@/data/socials";

export function SocialLinks({ className, showLabels = false }: { className?: string; showLabels?: boolean }) {
  return (
    <div className={className}>
      <a href={socialUrls.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (yeni sekmede açılır)">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
          <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.8 10.8 0 0 1 5.62 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.24 2.69.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.04.76 2.1v3.08c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z" />
        </svg>
        {showLabels && <><span>GitHub</span><ArrowUpRight size={15} aria-hidden="true" /></>}
      </a>
      <a href={socialUrls.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (yeni sekmede açılır)">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
          <path d="M20.5 2h-17C2.67 2 2 2.67 2 3.5v17c0 .83.67 1.5 1.5 1.5h17c.83 0 1.5-.67 1.5-1.5v-17c0-.83-.67-1.5-1.5-1.5ZM8 19H5V9.5h3V19ZM6.5 8.2a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5ZM19 19h-3v-4.64c0-1.1-.02-2.53-1.55-2.53-1.55 0-1.79 1.21-1.79 2.45V19h-3V9.5h2.88v1.3h.04a3.16 3.16 0 0 1 2.84-1.56c3.04 0 3.58 2 3.58 4.59V19Z" />
        </svg>
        {showLabels && <><span>LinkedIn</span><ArrowUpRight size={15} aria-hidden="true" /></>}
      </a>
    </div>
  );
}
