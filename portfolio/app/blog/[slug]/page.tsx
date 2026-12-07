/* eslint-disable react/jsx-no-comment-textnodes */
import Link from "next/link";
import Image from "next/image";
import {
  getPostContent,
  getPublishedPosts,
  isPostPublished,
} from "@/lib/github";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import LineNumberGutter from "@/components/LineNumberGutter";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const { meta } = await getPostContent(`${decodedSlug}.md`);
  const title = meta.title || decodedSlug.replace(/-/g, " ");

  return buildPageMetadata({
    title: `${title} | Pedro Martins`,
    description: meta.description || `${title} - a write-up by Pedro Gradowski Martins.`,
    path: `/blog/${encodeURIComponent(decodedSlug)}/`,
    type: "article",
  });
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const { meta, content } = await getPostContent(`${decodedSlug}.md`);

  if (!isPostPublished(meta)) {
    notFound();
  }

  return (
    <div className="h-screen w-full bg-[#181818] text-[#B1B1B1] font-mono overflow-hidden flex">
      {/* Sidebar Esquerda */}
      <aside className="w-85 hidden lg:flex flex-col p-10 h-full border-r border-white/5 bg-[#181818] z-20">
         <Link href="/blog" className="text-green-500 hover:text-white transition-colors mb-10 text-sm font-bold">
           &lt; cd ..
         </Link>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full flex flex-col relative min-w-0 bg-[#1F1F1F]">
        <header className="h-11 flex-none flex items-center px-10 border-b border-white/5 bg-[#181818] z-10 text-[10px] font-bold text-[#555] uppercase tracking-widest">
          File: <span className="text-white ml-2">{decodedSlug}.md</span>
        </header>

        <div className="flex-1 relative h-full overflow-y-auto scroll-smooth bg-[#1F1F1F] custom-scrollbar">
          <div data-line-number-layout className="min-h-full flex flex-row items-start">
            {/* Gutter */}
            <LineNumberGutter initialCount={200} placement="flow" />

            {/* Article */}
            <div
              data-line-number-content
              className="flex-1 py-16 md:py-24 px-8 md:px-20 max-w-4xl"
            >
              <h1 className="text-5xl md:text-6xl font-bold text-white tracking-tighter italic uppercase mb-4">
                {meta.title || decodedSlug.replace(/-/g, " ")}
              </h1>
              <p className="text-xs text-[#555] mb-16 font-bold uppercase tracking-widest">
                Published: {meta.date || "2026.02.12"} // Root Access: Granted
              </p>

              <article className="prose prose-invert prose-green max-w-none 
                prose-headings:text-white prose-headings:italic prose-headings:tracking-tighter prose-headings:mb-6
                [&>p]:text-[#B1B1B1] [&>p]:leading-loose [&>p]:mb-8
                prose-pre:bg-[#181818] prose-pre:border prose-pre:border-white/5
                prose-li:marker:text-green-500 prose-ul:pl-5
                [&_input[type='checkbox']]:appearance-none 
                [&_input[type='checkbox']]:w-4 
                [&_input[type='checkbox']]:h-4 
                [&_input[type='checkbox']]:border 
                [&_input[type='checkbox']]:border-white/30 
                [&_input[type='checkbox']]:rounded-sm 
                [&_input[type='checkbox']]:bg-[#111] 
                [&_input[type='checkbox']]:mr-2 
                [&_input[type='checkbox']]:translate-y-0.5
                [&_input[type='checkbox']:checked]:bg-green-500 
                [&_input[type='checkbox']:checked]:border-green-500">
                
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm, remarkBreaks]} 
                  components={{
                    a: (props) => <a {...props} target="_blank" className="text-green-500 hover:underline" />,
                    img: (props) => {
                      const rawSrc = (props.src as string) || "";
                      const filename = rawSrc.split('/').pop() || "";
                      const sanitizedFilename = filename.split(' ').join('%20');
                      const imageSrc = rawSrc.startsWith("http")
                        ? rawSrc
                        : `/blog-images/${sanitizedFilename}`;

                      return (
                        <Image
                          src={imageSrc}
                          alt={props.alt || "Blog Image"}
                          width={800}
                          height={450}
                          unoptimized={true}
                          className="rounded-lg w-full h-auto object-cover my-8 block" 
                        />
                      );
                    }
                  }}
                >
                  {content}
                </ReactMarkdown>
              </article>
            </div>
          </div>
        </div>
      </main>

      <aside className="w-60 hidden xl:block h-full border-l border-white/5 bg-[#181818] z-20 opacity-30"></aside>
    </div>
  );
}
