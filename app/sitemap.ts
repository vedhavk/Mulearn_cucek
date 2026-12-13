import { gamesEnabled } from "@/lib/journey/flag";
import type { MetadataRoute } from "next";
import { site, siteUrl } from "@/content/site";
import { getPastEvents, getUpcomingEvents } from "@/lib/data";
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lists = await Promise.all([getUpcomingEvents(), getPastEvents()]);
  const eventPaths = new Set(lists.flat().map(({ slug }) => "/events/" + slug));
  return ["/", ...site.nav.map(({ href }) => href), "/privacy", ...(gamesEnabled ? ["/play/quiz"] : []), ...eventPaths].map((path) => ({ url: new URL(path, siteUrl).href }));
}
