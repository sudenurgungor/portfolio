type Localized = { tr: string; en: string };

export type ProjectScreenshot = {
  src: string;
  width: number;
  height: number;
  caption: Localized;
};

export type Project = {
  slug: string;
  name: string;
  category: Localized;
  description: Localized;
  technologies: readonly string[];
  featured: boolean;
  gallery: readonly [ProjectScreenshot, ...ProjectScreenshot[]];
  githubUrl?: string;
  githubShowcase?: boolean;
  liveDemoUrl?: string;
  liveDemoLabel?: Localized;
  downloadUrl?: string;
  demoStatus: Localized;
};

function capture(file: string, width: number, height: number, tr: string, en: string): ProjectScreenshot {
  return { src: `/projects/velmora/${file}.png`, width, height, caption: { tr, en } };
}

function android(file: string, tr: string, en: string) {
  return capture(`android-${file}`, 1080, 2400, tr, en);
}

export const velmoraShowcase = {
  home: android("home", "Mağaza ana sayfası", "Editorial storefront"),
  product: android("product", "Ürün galerisi ve varyantlar", "Product gallery and variants"),
  bag: android("bag", "Varyant bazlı sepet", "Variant bag"),
  checkout: android("checkout-tr", "USD tutarlı Türkçe sipariş özeti", "Turkish checkout with USD settlement"),
  confirmation: android("confirmation", "Demo sipariş onayı", "Demo confirmation"),
  dashboard: capture("admin-overview-tr-desktop", 1440, 1276, "Örnek verili masaüstü paneli · Türkçe", "Desktop dashboard with sample data · Turkish"),
  order: capture("admin-demo-order", 1224, 1016, "Demo sipariş kaydı ve hazırlama simülasyonu", "Demo order and simulated fulfillment"),
  collection: capture("admin-collection-preview", 1152, 347, "İki dilli, personele özel koleksiyon önizlemesi", "Bilingual staff-only collection preview"),
};

export const velmoraDesktop = {
  analytics: capture("review/admin-analytics-1600x1000", 1600, 1000, "Örnek verilerle analiz paneli", "Analytics dashboard with sample data"),
  products: capture("review/admin-products-1600x1000", 1600, 1000, "Ürün kataloğu yönetimi", "Product catalog management"),
  orders: capture("review/admin-orders-1600x1000", 1600, 1000, "Örnek siparişlerin yönetimi", "Demo order management"),
  inventory: capture("review/admin-inventory-1600x1000", 1600, 1000, "Varyant bazlı stok yönetimi", "Variant inventory management"),
};

function randevu(file: string, tr: string, en: string, width = 1917, height = 1078): ProjectScreenshot {
  return { src: `/projects/randevupro/${file}.png`, width, height, caption: { tr, en } };
}

export const randevuProShowcase = {
  dashboard: randevu("owner-services", "İşletme sahibi · Hizmet yönetimi", "Business owner · Service management"),
  booking: randevu("customer-booking", "Müşteri · Randevu oluşturma", "Customer · Appointment booking"),
};

function cyberPulse(file: string, width: number, height: number, tr: string, en: string): ProjectScreenshot {
  return { src: `/projects/cyberpulse/${file}.png`, width, height, caption: { tr, en } };
}

export const cyberPulseShowcase = {
  dashboard: cyberPulse("attack-statistics", 1197, 681, "Olay istatistikleri ve dağılım grafikleri", "Event statistics and distribution charts"),
  overview: cyberPulse("login", 1217, 562, "İzleme paneli ve olay özeti", "Monitoring dashboard and event summary"),
};

function belforti(file: string, tr: string, en: string, width = 1920, height = 1080): ProjectScreenshot {
  return { src: `/projects/belforti/${file}.webp`, width, height, caption: { tr, en } };
}

function ember(file: string, tr: string, en: string, width = 1920, height = 1080): ProjectScreenshot {
  return { src: `/projects/ember-burger/${file}.webp`, width, height, caption: { tr, en } };
}

function aureva(file: number, width: number, height: number, tr: string, en: string): ProjectScreenshot {
  return { src: `/projects/aureva/${file}.png`, width, height, caption: { tr, en } };
}

export const projects: readonly Project[] = [{
  slug: "velmora",
  name: "VELMORA",
  category: { tr: "Mobil E-Ticaret & Yönetim Paneli", en: "Mobile Commerce & Admin Dashboard" },
  description: {
    tr: "Flutter ile geliştirdiğim iki dilli mobil alışveriş uygulaması ve Next.js tabanlı yönetim paneli. Ürün keşfinden sepet yönetimine, stok takibinden sipariş yönetimine kadar e-ticaret süreçlerini kapsayan bir portföy projesi.",
    en: "A bilingual mobile shopping app I built with Flutter, paired with a Next.js admin dashboard. The portfolio project covers product discovery, bag management, inventory tracking, and order management.",
  },
  technologies: ["Flutter", "Dart", "Next.js", "Supabase", "PostgreSQL"],
  featured: true,
  demoStatus: { tr: "Çevrimdışı Android demosu ve yerel yönetim paneli", en: "Offline Android demo and local admin dashboard" },
  gallery: [
    velmoraShowcase.home,
    velmoraShowcase.product,
    velmoraShowcase.dashboard,
    android("onboarding", "Android ilk açılış", "Android first launch"),
    velmoraShowcase.bag,
    android("checkout-en", "İngilizce sipariş özeti", "English checkout"),
    velmoraShowcase.checkout,
    velmoraShowcase.confirmation,
    android("order-history", "Cihazdaki sipariş geçmişi", "On-device receipts"),
    capture("admin-overview-en-desktop", 1440, 1276, "Örnek verili masaüstü paneli · İngilizce", "Desktop dashboard with sample data · English"),
    capture("admin-overview-tr-mobile", 393, 2309, "Örnek verili mobil panel · Türkçe", "Mobile dashboard with sample data · Turkish"),
    capture("admin-overview-en-mobile", 393, 2304, "Örnek verili mobil panel · İngilizce", "Mobile dashboard with sample data · English"),
    velmoraShowcase.order,
    velmoraShowcase.collection,
    velmoraDesktop.analytics,
    velmoraDesktop.products,
    velmoraDesktop.orders,
    velmoraDesktop.inventory,
  ],
}, {
  slug: "randevupro",
  name: "RandevuPro",
  category: { tr: "Online Randevu & İşletme Yönetim Sistemi", en: "Online Booking & Business Management" },
  description: {
    tr: "Python ve Flask ile geliştirdiğim, hizmet sektöründeki işletmelere yönelik randevu yönetim sistemi. Müşteri rezervasyonlarını, çalışan takvimlerini, kampanyaları ve işletme operasyonlarını rol bazlı yönetim panelleriyle bir araya getiriyor.",
    en: "A web-based appointment management system built with Python and Flask for service-based businesses. It brings customer bookings, employee schedules, promotional campaigns and business operations together through role-based management panels.",
  },
  technologies: ["Python", "Flask", "PostgreSQL", "JavaScript", "Resend"],
  featured: true,
  githubUrl: "https://github.com/sudenurgungor/RandevuPro-Showcase",
  githubShowcase: true,
  demoStatus: { tr: "Portföy sürümü · Kaynak kodu özel", en: "Portfolio edition · Private source code" },
  gallery: [
    randevu("customer-home", "Müşteri ana sayfası", "Customer home page", 1901),
    randevu("customer-services", "Müşteri · Hizmetler", "Customer · Services"),
    randevuProShowcase.booking,
    randevu("customer-lookup", "Müşteri · Randevu sorgulama", "Customer · Appointment lookup"),
    randevuProShowcase.dashboard,
    randevu("employee-dashboard", "Çalışan · Genel bakış", "Employee · Dashboard", 1917, 1077),
    randevu("employee-time-off-requests", "Çalışan · İzin taleplerim", "Employee · Time-off requests"),
  ],
}, {
  slug: "cyberpulse",
  name: "CyberPulse",
  category: { tr: "Gerçek Zamanlı Ağ Güvenliği Sistemi — IDS/IPS", en: "Real-Time Network Security System — IDS/IPS" },
  description: {
    tr: "Bitirme projem kapsamında geliştirdiğim, ağ trafiğini gerçek zamanlı analiz eden saldırı tespit ve önleme sistemi. Şüpheli ağ hareketlerini tespit ederek güvenlik olaylarını kaydeder ve web tabanlı yönetim paneli üzerinden izlenmesini sağlar.",
    en: "A real-time network intrusion detection and prevention system developed as my graduation project. It analyzes network traffic, identifies suspicious activity and provides a web-based dashboard for monitoring security events.",
  },
  technologies: ["Python", "Scapy", "Flask", "PostgreSQL", "Linux", "iptables"],
  featured: true,
  githubUrl: "https://github.com/sudenurgungor/CyberPulse",
  demoStatus: { tr: "Üniversite Bitirme Projesi", en: "University Graduation Project" },
  gallery: [
    cyberPulseShowcase.dashboard,
    cyberPulseShowcase.overview,
    cyberPulse("ip-lists", 1212, 687, "İzin verilen ve engellenen IP listelerinin yönetimi", "Allowlist and denylist management"),
    cyberPulse("blocked-ips", 1212, 672, "Engellenen IP adreslerinin izleme ekranı", "Blocked IP monitoring"),
    cyberPulse("rule-settings1", 1177, 405, "Engelleme kurallarının açma ve kapatma ayarları", "Blocking rule controls"),
  ],
}, {
  slug: "belforti",
  name: "BELFORTİ EYEWEAR",
  category: { tr: "Kurumsal Web Sitesi & Dijital Ürün Kataloğu", en: "Corporate Website & Digital Product Catalog" },
  description: {
    tr: "BELFORTİ EYEWEAR markası için geliştirdiğim WordPress tabanlı kurumsal web sitesi. Gözlük koleksiyonlarını, ürün modellerini ve WhatsApp üzerinden müşteri iletişimini bir araya getiriyor.",
    en: "A WordPress website developed for BELFORTİ EYEWEAR, bringing together eyewear collections, product showcases and direct customer communication through WhatsApp.",
  },
  technologies: ["WordPress"],
  featured: false,
  demoStatus: { tr: "Freelance · Müşteri Projesi", en: "Freelance · Client Project" },
  gallery: [
    belforti("home-hero", "Ana sayfa · BELFORTİ EYEWEAR tanıtımı", "Homepage · BELFORTİ EYEWEAR introduction"),
    belforti("home-collections", "Ana sayfa · Masterwork, Signature ve Essential koleksiyonları", "Homepage · Masterwork, Signature and Essential collections"),
    belforti("home-brand", "Ana sayfa · Stilin Ötesinde Bir Duruş", "Homepage · Brand introduction"),
    belforti("home-selected", "Ana sayfa · Seçili Modeller", "Homepage · Featured models"),
    belforti("about", "Hakkımızda · Markamızın Hikâyesi", "About · Brand story"),
    belforti("mobile-home", "Mobil · Ana sayfa", "Mobile · Homepage", 390, 844),
    belforti("mobile-products", "Mobil · Tüm Modeller kataloğu", "Mobile · All models catalog", 390, 844),
  ],
}, {
  slug: "aureva",
  name: "AUREVA REAL ESTATE",
  category: { tr: "Gayrimenkul ve ilan yönetim sistemi", en: "Real Estate and Listing Management System" },
  description: {
    tr: "Gayrimenkul portföyünü, ilan arama ve filtreleme araçlarını ve ilan yönetim panelini bir araya getiren WordPress projesi.",
    en: "A WordPress project that brings together a real estate portfolio, listing search and filters, and a listing management dashboard.",
  },
  technologies: ["WordPress", "Elementor", "PHP", "CSS"],
  featured: false,
  demoStatus: { tr: "Portföy Projesi", en: "Portfolio Project" },
  gallery: [
    aureva(1, 1917, 997, "Ana sayfa · AUREVA tanıtımı", "Homepage · AUREVA introduction"),
    aureva(2, 1917, 1043, "Ana sayfa · Öne çıkan gayrimenkuller", "Homepage · Featured properties"),
    aureva(4, 1916, 1033, "Gayrimenkuller · İlan arama ve filtreleme", "Properties · Listing search and filters"),
    aureva(12, 1917, 1075, "Gayrimenkul portföyü · İlan kartları", "Property portfolio · Listing cards"),
    aureva(5, 1917, 1042, "İlan detayı · Modern Bahçeli Müstakil Ev", "Listing details · Modern detached house with garden"),
    aureva(9, 1741, 1046, "Yönetim paneli · Genel bakış", "Management dashboard · Overview"),
    aureva(10, 1741, 1047, "Yönetim paneli · Tüm gayrimenkuller", "Management dashboard · All properties"),
    aureva(11, 1738, 1046, "Yönetim paneli · Yeni ilan ekleme", "Management dashboard · New listing"),
    aureva(13, 375, 776, "Mobil · Ana sayfa", "Mobile · Homepage"),
    aureva(14, 377, 815, "Mobil · Gayrimenkul portföyü ve filtreler", "Mobile · Property portfolio and filters"),
    aureva(15, 375, 815, "Mobil ilan detayı · Özel Havuzlu Ege Villası", "Mobile listing details · Aegean villa with private pool"),
    aureva(3, 1917, 1040, "Ana sayfa · Danışmanlık hizmetleri", "Homepage · Advisory services"),
    aureva(6, 1915, 1045, "Hakkımızda · AUREVA", "About · AUREVA"),
    aureva(7, 1917, 1047, "Hizmetlerimiz · Gayrimenkul çözümleri", "Services · Real estate solutions"),
    aureva(8, 1917, 1078, "İletişim · Mesaj formu", "Contact · Message form"),
  ],
}, {
  slug: "ember-burger",
  name: "EMBER BURGER",
  category: { tr: "İnteraktif QR Menü", en: "Interactive QR Menu" },
  description: {
    tr: "Restoran ve kafeler için geliştirdiğim mobil uyumlu dijital menü uygulaması. Ürünleri kategorilere göre keşfetmeyi ve içeriklerini incelemeyi kolaylaştıran interaktif bir kullanıcı deneyimi sunuyor.",
    en: "A mobile-friendly digital menu developed for restaurants and cafés, featuring interactive product browsing, category navigation and detailed menu information.",
  },
  technologies: ["HTML", "CSS", "JavaScript"],
  featured: false,
  demoStatus: { tr: "Demo Projesi", en: "Demo Project" },
  liveDemoUrl: "https://ember-burger-demo.netlify.app/",
  liveDemoLabel: { tr: "Canlı Demo", en: "Live Demo" },
  gallery: [
    ember("home-hero", "Ana sayfa · Ateşin Tadı", "Homepage · Taste of Fire"),
    ember("digital-menu", "Dijital menü · Kategoriler ve ürün kartları", "Digital menu · Categories and product cards"),
    ember("burger-list", "Burgerler · Menü ürünleri", "Burgers · Menu items"),
    ember("categories", "Kategori filtresi · İçecekler", "Category filter · Drinks"),
    ember("search", "Ürün arama · Smoky BBQ Burger sonucu", "Product search · Smoky BBQ Burger result"),
    ember("product-detail", "Ürün detayı · Classic Cheeseburger", "Product details · Classic Cheeseburger"),
    ember("mobile-home", "Mobil · Ana sayfa", "Mobile · Homepage", 390, 844),
    ember("mobile-menu", "Mobil · Dijital menü ve kategori filtreleri", "Mobile · Digital menu and category filters", 390, 844),
    ember("mobile-detail", "Mobil · Classic Cheeseburger ürün detayı", "Mobile · Classic Cheeseburger product details", 390, 844),
  ],
}];
