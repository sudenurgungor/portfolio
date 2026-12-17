import type { MetadataRoute } from "next";
import { canIndex, siteUrl } from "./site-seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: canIndex && siteUrl ? new URL("/sitemap.xml", siteUrl).href : undefined,
  };
}
