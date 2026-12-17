type Localized = { tr: string; en: string };

type Technology = {
  name: string;
  icon: string;
  color: `#${string}`;
};

export type TechnologyGroup = {
  id: "languages" | "web" | "mobile" | "database" | "tools";
  title: Localized;
  technologies: readonly Technology[];
};

export const technologyCopy = {
  tr: {
    label: "TEKNİK ALTYAPI",
    heading: ["Kullandığım", "teknolojiler."] as const,
    description: "Projelerimde ve öğrenme sürecimde kullandığım programlama dilleri, teknolojiler ve araçlar.",
  },
  en: {
    label: "TECHNOLOGY STACK",
    heading: ["Technologies", "I use."] as const,
    description: "Programming languages, technologies and tools I use in my projects and while learning.",
  },
};

// Icon names and colors come from Simple Icons 13.21.0.
export const technologyGroups: readonly TechnologyGroup[] = [
  {
    id: "languages",
    title: { tr: "Programlama Dilleri", en: "Programming Languages" },
    technologies: [
      { name: "Python", icon: "python", color: "#3776AB" },
      { name: "C", icon: "c", color: "#A8B9CC" },
      { name: "C++", icon: "cplusplus", color: "#00599C" },
    ],
  },
  {
    id: "web",
    title: { tr: "Web Geliştirme", en: "Web Development" },
    technologies: [
      { name: "HTML5", icon: "html5", color: "#E34F26" },
      { name: "CSS3", icon: "css3", color: "#1572B6" },
      { name: "JavaScript", icon: "javascript", color: "#F7DF1E" },
      { name: "Flask", icon: "flask-horn", color: "#000000" },
    ],
  },
  {
    id: "mobile",
    title: { tr: "Mobil Geliştirme", en: "Mobile Development" },
    technologies: [
      { name: "Flutter", icon: "flutter", color: "#02569B" },
      { name: "Dart", icon: "dart", color: "#0175C2" },
    ],
  },
  {
    id: "database",
    title: { tr: "Veritabanı", en: "Databases" },
    technologies: [
      { name: "PostgreSQL", icon: "postgresql", color: "#4169E1" },
      { name: "MySQL", icon: "mysql-dolphin", color: "#4479A1" },
      { name: "Supabase", icon: "supabase", color: "#3FCF8E" },
    ],
  },
  {
    id: "tools",
    title: { tr: "Araçlar ve Platformlar", en: "Tools & Platforms" },
    technologies: [
      { name: "Git", icon: "git", color: "#F05032" },
      { name: "GitHub", icon: "github", color: "#181717" },
      { name: "Linux", icon: "linux", color: "#FCC624" },
      { name: "WordPress", icon: "wordpress", color: "#21759B" },
    ],
  },
];
