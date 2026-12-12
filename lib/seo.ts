import type { Metadata } from "next";
import { site, siteUrl } from "@/content/site";
export function pageMetadata(title: string, description: string, path: string, image = "/og.png"): Metadata {
  const url = new URL(path, siteUrl);
  const imageUrl = new URL(image, siteUrl);
  return {
    title: path === "/" ? site.name : title + " | " + site.name,
    description, alternates: { canonical: url },
    openGraph: { type: "website", siteName: site.name, title, description, url, images: [imageUrl] },
    twitter: { card: "summary_large_image", title, description, images: [imageUrl] },
  };
}
