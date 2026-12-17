type Localized = { tr: string; en: string };

type TimelineDate = {
  label: Localized;
  dateTime?: string;
};

export type TimelineEntry = {
  id: string;
  kind: "freelance" | "education" | "internship";
  title: Localized;
  organization: Localized;
  degree?: Localized;
  location?: Localized;
  start: TimelineDate;
  end: TimelineDate;
  description: Localized;
  highlights: readonly Localized[];
  project?: { slug: string; label: Localized };
};

export const experienceCopy = {
  tr: { label: "KARİYER YOLCULUĞUM", heading: ["Deneyim ve", "eğitim."], details: "Ayrıntılar" },
  en: { label: "CAREER JOURNEY", heading: ["Experience and", "education."], details: "Details" },
};

export const experience: readonly TimelineEntry[] = [
  {
    id: "freelance",
    kind: "freelance",
    title: { tr: "Freelance Yazılım Geliştirici", en: "Freelance Web Developer" },
    organization: { tr: "Bağımsız Çalışma", en: "Independent" },
    start: { label: { tr: "Kasım 2026", en: "November 2026" }, dateTime: "2026-11" },
    end: { label: { tr: "Günümüz", en: "Present" } },
    description: {
      tr: "Müşteri ihtiyaçlarına yönelik web siteleri geliştiriyorum. Tasarımdan yayına alma sürecine kadar mobil uyumluluk, kullanıcı deneyimi ve içerik yönetimi üzerine çalışıyorum.",
      en: "I build websites around client needs. From design to launch, I focus on mobile responsiveness, user experience and content management.",
    },
    highlights: [
      { tr: "Müşteri gereksinimlerinin analizi ve arayüz tasarımı", en: "Client requirements analysis and interface design" },
      { tr: "WordPress tabanlı kurumsal web sitesi ve dijital ürün kataloğu geliştirme", en: "Development of a WordPress business website and digital product catalog" },
      { tr: "Mobil uyumlu web arayüzleri oluşturma", en: "Building mobile-friendly web interfaces" },
    ],
  },
  {
    id: "software-engineering",
    kind: "education",
    title: { tr: "Yazılım Mühendisliği", en: "Software Engineering" },
    organization: { tr: "Lefke Avrupa Üniversitesi", en: "European University of Lefke" },
    degree: { tr: "Lisans", en: "Bachelor’s degree" },
    location: { tr: "Lefke, KKTC", en: "Lefke, Northern Cyprus" },
    start: { label: { tr: "2022", en: "2022" }, dateTime: "2022" },
    end: { label: { tr: "Haziran 2026", en: "June 2026" }, dateTime: "2026-06" },
    description: {
      tr: "Yazılım geliştirme, algoritmalar, veritabanı sistemleri ve bilgisayar ağları üzerine eğitim aldım.",
      en: "I studied software development, algorithms, database systems and computer networks.",
    },
    highlights: [
      { tr: "Yazılım mühendisliği ve sistem tasarımı", en: "Software engineering and systems design" },
      { tr: "Veritabanı yönetim sistemleri", en: "Database management systems" },
      { tr: "Bitirme Projesi: CyberPulse IDS/IPS", en: "Graduation project: CyberPulse IDS/IPS" },
    ],
    project: { slug: "cyberpulse", label: { tr: "Bitirme Projemi İncele", en: "View my graduation project" } },
  },
  {
    id: "labris",
    kind: "internship",
    title: { tr: "Yazılım Mühendisliği Stajyeri", en: "Software Engineering Intern" },
    organization: { tr: "Labris Networks", en: "Labris Networks" },
    location: { tr: "Ankara, Türkiye", en: "Ankara, Türkiye" },
    start: { label: { tr: "30 Haziran 2025", en: "30 June 2025" }, dateTime: "2025-06-30" },
    end: { label: { tr: "7 Ağustos 2025", en: "7 August 2025" }, dateTime: "2025-08-07" },
    description: {
      tr: "Stajım süresince Linux sistemleri, ağ güvenliği ve web uygulama güvenliği alanlarında uygulamalı çalışmalar gerçekleştirdim.",
      en: "During my internship, I gained hands-on experience with Linux systems, network security and web application security.",
    },
    highlights: [
      { tr: "Linux sistemleri ve ağ güvenliği çalışmaları", en: "Practical work with Linux systems and network security" },
      { tr: "Python, Flask ve Django ile web uygulama geliştirme çalışmaları", en: "Web application development practice with Python, Flask and Django" },
      { tr: "Wireshark ile ağ trafiği analizi", en: "Network traffic analysis with Wireshark" },
      { tr: "Nginx ve ModSecurity ile web uygulama güvenliği çalışmaları", en: "Web application security practice with Nginx and ModSecurity" },
    ],
  },
];
