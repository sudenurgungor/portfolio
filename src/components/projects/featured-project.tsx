import type { ReactNode } from "react";
import { projects, type Project } from "@/data/projects";
import { CyberPulseStory } from "./cyberpulse-story";
import { OtherProjects } from "./project-card";
import { ProjectGallery } from "./project-gallery";
import { RandevuProStory } from "./randevupro-story";
import { VelmoraStory } from "./velmora-story";
import styles from "./projects.module.css";

export function FeaturedProject({ project, children, reversed }: {
  project: Project;
  children: ReactNode;
  reversed?: boolean;
}) {
  return (
    <article id={project.slug} data-companion-obstacle tabIndex={-1} className={reversed ? `${styles.featured} ${styles.reversed}` : styles.featured}
      aria-labelledby={`${project.slug}-title`}>
      <div className={styles.info}>
        <p className={styles.category}>{project.category.tr}</p>
        <h3 className={project.slug === "cyberpulse" ? styles.cyberTitle : undefined} id={`${project.slug}-title`}>{project.name}</h3>
        <p className={styles.description}>{project.description.tr}</p>
        <ul className={styles.technologies} aria-label="Teknolojiler">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        <p className={styles.status}>{project.demoStatus.tr}</p>
        <div className={styles.actions}>
          <ProjectGallery project={project} />
          {project.githubUrl && (
            <a href={project.githubUrl} className={styles.github} target="_blank" rel="noopener noreferrer"
              aria-label={project.githubShowcase
                ? "GitHub’da İncele (tanıtım deposu, yeni sekmede açılır)"
                : "GitHub’da İncele (yeni sekmede açılır)"}>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.8 10.8 0 0 1 5.62 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.24 2.69.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.04.76 2.1v3.08c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z" />
              </svg>
              GitHub&apos;da İncele
            </a>
          )}
        </div>
      </div>
      {children}
    </article>
  );
}

export function ProjectsSection() {
  const featured = projects.filter((project) => project.featured);
  const additional = projects.filter((project) => !project.featured);
  if (!projects.length) return null;

  return (
    <section id="projects" className={styles.section} aria-labelledby="home-projects">
      <div className={styles.layout}>
        <div className={styles.content}>
          <p className={styles.label} data-companion-obstacle>PROJELER</p>
          <h2 id="home-projects" data-companion-obstacle>Seçili projelerim.</h2>
          {featured.map((project) => {
            if (project.slug === "velmora") return <VelmoraStory key={project.slug} project={project} />;
            if (project.slug === "randevupro") return <RandevuProStory key={project.slug} project={project} />;
            if (project.slug === "cyberpulse") return <CyberPulseStory key={project.slug} project={project} />;
            return <FeaturedProject key={project.slug} project={project}>{null}</FeaturedProject>;
          })}
          {additional.length > 0 && <OtherProjects projects={additional} />}
        </div>
        <div className={styles.rail} data-companion-space="0.59" data-companion-edge aria-hidden="true" />
      </div>
    </section>
  );
}
