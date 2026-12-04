import type { MetadataRoute } from "next";
import { showWriting, work } from "@/data/redesign";

function getBaseUrl(): string {
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

/** Home, the case studies in Selected work, the playground, and writing when it is shown. */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const paths = [
    "",
    ...work.filter((w) => !w.external).map((w) => w.href),
    "/playground",
    ...(showWriting ? ["/writing"] : []),
  ];
  return paths.map((path) => ({ url: `${baseUrl}${path}`, lastModified: new Date() }));
}
