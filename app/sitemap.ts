import type { MetadataRoute } from "next";
import { profile, projects } from "@/content/portfolio";
import { absoluteUrl } from "@/lib/site-url";

/**
 * Brief §12.1: homepage, project collection, every valid project, media kit,
 * and privacy. lastModified is omitted: there is no real per-page edit date,
 * and new Date() would only report the build time.
 *
 * `images` adds Google image-sitemap entries so the portrait and project
 * photos can surface in image search.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const portrait = profile.portrait ? [absoluteUrl(profile.portrait)] : [];

  return [
    { url: absoluteUrl("/"), priority: 1, images: portrait },
    { url: absoluteUrl("/projects"), priority: 0.8 },
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      priority: 0.6,
      ...(project.image && { images: [absoluteUrl(project.image.src)] }),
    })),
    { url: absoluteUrl("/media-kit"), priority: 0.7, images: portrait },
    { url: absoluteUrl("/privacy"), priority: 0.2 },
  ];
}
