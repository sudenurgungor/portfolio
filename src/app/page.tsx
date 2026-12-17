
import type { Metadata } from "next";
import { Hero } from "@/components/sections/hero";
import { SiteFooter } from "@/components/site-footer";
import { socialUrls } from "@/data/socials";
import { canIndex, siteDescription, siteName, siteTitle, siteUrl } from "./site-seo";

const socialImage = siteUrl && {
  url: new URL("/og-image.png", siteUrl).href,
  width: 1200,
  height: 630,
  alt: "Sude Güngör — Yazılım Mühendisi",
};

export const metadata: Metadata = {
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  robots: { index: canIndex, follow: true },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName,
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    images: socialImage ? [socialImage] : undefined,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: socialImage ? [socialImage] : undefined,
  },
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": siteUrl ? new URL("#person", siteUrl).href : undefined,
  name: siteName,
  jobTitle: "Yazılım Mühendisi",
  url: siteUrl?.href,
  sameAs: Object.values(socialUrls),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <main><Hero /></main>
      <SiteFooter />
    </>
  );
}
