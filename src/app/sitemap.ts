import type { MetadataRoute } from "next";
import { getPublicContent } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { romeNow } from "@/lib/time";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { settings } = await getPublicContent();
  const today = romeNow().date;
  // event pages with a future evening (or still published): the others are over
  const events = settings.events.filter((e) => e.enabled && e.image_url !== "" && [e.to, ...e.dates].some((d) => d >= today));

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/menu`, changeFrequency: "weekly", priority: 0.9, alternates: { languages: { en: `${SITE_URL}/en/menu` } } },
    { url: `${SITE_URL}/en/menu`, changeFrequency: "weekly", priority: 0.8, alternates: { languages: { it: `${SITE_URL}/menu` } } },
    { url: `${SITE_URL}/prenota`, changeFrequency: "monthly", priority: 0.9 },
    ...events.flatMap((e) => [
      { url: `${SITE_URL}/eventi/${e.slug}`, changeFrequency: "weekly" as const, priority: 0.7, alternates: { languages: { en: `${SITE_URL}/en/eventi/${e.slug}` } } },
      { url: `${SITE_URL}/en/eventi/${e.slug}`, changeFrequency: "weekly" as const, priority: 0.6, alternates: { languages: { it: `${SITE_URL}/eventi/${e.slug}` } } },
    ]),
  ];
}
