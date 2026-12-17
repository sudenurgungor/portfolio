import type { MetadataRoute } from "next";
import { canIndex, siteUrl } from "./site-seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return canIndex && siteUrl ? [{ url: siteUrl.href }] : [];
}
