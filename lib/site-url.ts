import type { Metadata } from "next";

/**
 * Portfolio domain and indexing switch (brief §12.1), set per deployment:
 *
 *   SITE_URL=https://example.com   the chosen portfolio domain (not bizmastersolutions.lk
 *                                  unless the portfolio is deliberately hosted there)
 *   ALLOW_INDEXING=true            production only; previews stay noindex
 *
 * Without SITE_URL, canonical URLs are omitted and crawlers are kept out.
 */
const configuredUrl = process.env.SITE_URL?.trim().replace(/\/+$/, "");

export const siteUrl = configuredUrl || "http://localhost:3000";
export const hasSiteUrl = Boolean(configuredUrl);
export const allowIndexing = hasSiteUrl && process.env.ALLOW_INDEXING === "true";

/**
 * Search-console ownership tokens (the `content` value only, not the whole
 * meta tag). Emitted only on indexed deployments.
 */
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
const bingVerification = process.env.BING_SITE_VERIFICATION?.trim();

export const siteVerification: Metadata["verification"] =
  allowIndexing && (googleVerification || bingVerification)
    ? {
        ...(googleVerification && { google: googleVerification }),
        ...(bingVerification && { other: { "msvalidate.01": bingVerification } }),
      }
    : undefined;

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString();
}

/**
 * Served by app/opengraph-image.tsx. Listed explicitly because a page-level
 * openGraph object replaces the inherited one, dropping the file-based image.
 */
const ogImage = { url: "/opengraph-image", width: 1200, height: 630, alt: "Mahesh Ravindra, Founder & CEO, BIZmaster Solutions" };

/**
 * Shared Open Graph fields. A page-level openGraph object replaces the
 * layout's wholesale, so every page spreads these back in.
 */
export const baseOpenGraph = { siteName: "Mahesh Ravindra", locale: "en_GB" } as const;

/** Per-page title, description, canonical, and matching Open Graph / X card fields. */
export function pageMetadata({
  title,
  description,
  path,
  image = ogImage,
}: {
  title?: string;
  description: string;
  path: string;
  /** Share card; defaults to the site-wide one. */
  image?: typeof ogImage;
}): Metadata {
  const fullTitle = title && `${title} — Mahesh Ravindra`;
  return {
    ...(title && { title }),
    description,
    ...(hasSiteUrl && { alternates: { canonical: path } }),
    openGraph: {
      ...baseOpenGraph,
      type: "website",
      ...(fullTitle && { title: fullTitle }),
      description,
      url: path,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      ...(fullTitle && { title: fullTitle }),
      description,
      images: [image],
    },
  };
}
