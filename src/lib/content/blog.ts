import { FALLBACK_BLOG_POSTS } from "@/lib/content/blog-fallback";
import type { BlogPost } from "@/lib/content/types";
import { getSanityClient } from "@/lib/sanity/client";
import { isSanityConfigured } from "@/lib/sanity/env";
import { mapSanityBlogDoc } from "@/lib/sanity/map-blog";
import { BLOG_POSTS_QUERY } from "@/lib/sanity/queries";

let cachedPosts: BlogPost[] | null = null;

async function fetchBlogFromSanity(): Promise<BlogPost[]> {
  const client = getSanityClient();
  if (!client) return [];

  try {
    const docs = await client.fetch<unknown[]>(BLOG_POSTS_QUERY);
    return docs
      .map((doc) => mapSanityBlogDoc(doc as Parameters<typeof mapSanityBlogDoc>[0]))
      .filter((p): p is BlogPost => Boolean(p));
  } catch (err) {
    console.error("[content] Sanity blog fetch failed", err);
    return [];
  }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (!isSanityConfigured()) return FALLBACK_BLOG_POSTS;

  if (cachedPosts) return cachedPosts;

  const remote = await fetchBlogFromSanity();
  const notice = FALLBACK_BLOG_POSTS.find(p=>p.slug==="wheelchair-basics-daily-transfers")!;
  if (!remote.length) return FALLBACK_BLOG_POSTS;
  cachedPosts = remote.map(p=>p.slug===notice.slug ? notice : p);
  return cachedPosts;
}

export async function getBlogPostBySlug(slug:string) {
  return (await getBlogPosts()).find(p=>p.slug===slug);
}

export { FALLBACK_BLOG_POSTS as BLOG_POSTS_STATIC };
