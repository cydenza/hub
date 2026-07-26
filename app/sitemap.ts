import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();

  return LOCALES.map((locale) => ({
    url: `${base}/${locale}`,
    changeFrequency: "weekly" as const,
    priority: locale === "ko" ? 1 : 0.8,
    alternates: {
      languages: Object.fromEntries(LOCALES.map((alt) => [alt, `${base}/${alt}`])),
    },
  }));
}
