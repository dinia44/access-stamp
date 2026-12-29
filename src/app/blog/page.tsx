import type { Metadata } from "next";
import Link from "next/link";
import { getBlogPosts } from "@/lib/content/blog";
import { staticPageMetadata } from "@/lib/seo/static-pages";

export const metadata: Metadata = staticPageMetadata("blog");

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="field-wrap stories">
      <header className="index-head">
        <p className="field-label">Access Stamp &nbsp; / &nbsp; Blog</p>
        <h1>Notes on getting around</h1>
        <p>Doorways, equipment and the questions that come up on a day out.</p>
      </header>
      {posts.map((p) => (
        <article key={p.slug}>
          <p className="field-label">{p.date}</p>
          <div>
            <h2>
              <Link href={`/blog/${p.slug}`}>{p.title}</Link>
            </h2>
            <p>{p.excerpt}</p>
          </div>
          <Link href={`/blog/${p.slug}`}>
            {p.slug === "wheelchair-basics-daily-transfers"
              ? "Why this article is paused"
              : "Read article"}{" "}
            →
          </Link>
        </article>
      ))}
    </div>
  );
}
