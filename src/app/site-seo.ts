import { isIP } from "node:net";

export const siteName = "Sude Güngör";
export const siteTitle = "Sude Güngör | Yazılım Mühendisi";
export const siteDescription =
  "Sude Güngör'ün yazılım mühendisliği portföyü. Web ve mobil uygulamalar, Python backend, veritabanı sistemleri ve siber güvenlik projelerini keşfedin.";

function publicOrigin(value: string | undefined) {
  const origin = value?.trim();
  if (!origin || !URL.canParse(origin)) return;

  const url = new URL(origin);
  const host = url.hostname.replace(/\.$/, "");
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" ||
      url.search || url.hash || !host.includes(".") || host.endsWith(".localhost") ||
      host.endsWith(".local") || isIP(host)) return;

  return new URL(url.origin);
}

const isNetlify = process.env.NETLIFY === "true";
export const siteUrl = publicOrigin(process.env.SITE_URL) ??
  (isNetlify ? publicOrigin(process.env.URL) : undefined);

export const canIndex = Boolean(siteUrl) && (!isNetlify || process.env.CONTEXT === "production");
