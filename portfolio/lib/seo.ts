import type { Metadata } from "next";

export const SITE_URL = "https://pedromartins.tech";
export const SITE_NAME = "Pedro Martins";
export const PERSON_NAME = "Pedro Gradowski Martins";
export const JOB_TITLE = "Infrastructure & Security Engineer";
export const DEFAULT_DESCRIPTION =
  "Pedro Gradowski Martins - Infrastructure & Security Engineer in Curitiba, Brazil. Case studies in self-hosted infrastructure, cloud security, DevSecOps and security research.";

// Static 1200x630 share card shipped from public/ (route-generated
// opengraph-image files are not used because the site is a static export).
export const DEFAULT_SHARE_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Pedro Martins - Infrastructure & Security Engineer",
};

// Public profiles that the site itself links to.
export const SAME_AS = [
  "https://github.com/PontoPe",
  "https://linkedin.com/in/pedro-g-martins",
  "https://instagram.com/pontope.gg",
];

/** Absolute URL for a site path; keeps the export's trailing-slash layout. */
export function absoluteUrl(path: string) {
  const withSlash = path.endsWith("/") ? path : `${path}/`;
  return new URL(withSlash, SITE_URL).toString();
}

type ShareImage = { url: string; width?: number; height?: number; alt?: string };

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  images?: ShareImage[];
};

/**
 * Builds canonical + Open Graph + Twitter metadata for a route. Next merges
 * openGraph/twitter shallowly, so each page sets the full object here instead
 * of relying on the root layout's defaults.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  images = [DEFAULT_SHARE_IMAGE],
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_US",
      url,
      title,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.map((image) => ({ url: image.url, alt: image.alt })),
    },
  };
}
