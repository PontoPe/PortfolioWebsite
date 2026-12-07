import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/github";
import { absoluteUrl } from "@/lib/seo";
import { generateStaticParams as getWorkParams } from "./work/[slug]/page";

// Required for `output: "export"`: emitted once at build time as out/sitemap.xml.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const workParams = await getWorkParams();
  const posts = await getPublishedPosts();

  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    ...workParams.map(({ slug }) => ({
      url: absoluteUrl(`/work/${slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: absoluteUrl("/work/truststack-threat-model/"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { url: absoluteUrl("/blog/"), changeFrequency: "weekly", priority: 0.7 },
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${encodeURIComponent(post.slug)}/`),
      // Posts without a parseable date fall back to a 0000 placeholder.
      ...(post.meta.dateTimestamp > 0 ? { lastModified: new Date(post.meta.dateTimestamp) } : {}),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
