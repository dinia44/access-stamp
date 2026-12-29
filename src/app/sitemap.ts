import type { MetadataRoute } from "next";
import { VENUES } from "@/data/venues";
import { getPublishedHelpCards } from "@/data/helpCards";
import { getAdviceArticles } from "@/lib/content/advice";
import { getBlogPosts } from "@/lib/content/blog";
import { getSiteUrl } from "@/lib/seo/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();


  const [articles, posts] = await Promise.all([
    getAdviceArticles(),
    getBlogPosts(),
  ]);

  const staticRoutes = [
    "",
    "/venue-finder",
    "/ask",
    "/resources",
    "/submit-venue",
    "/for-venues",
    "/for-venues/photo-guide",
    "/accessibility",
    "/advice",
    "/advice/rights",
    "/advice/education",
    "/advice/transport",
    "/advice/workplace",
    "/advice/travel",
    "/advice/sport",
    "/advice/care",
    "/advice/emergency",
    "/advice/equipment",
    "/advice/cars",
    "/advice/new-to-disability",
    "/advice/reasonable-adjustments-at-work/full-guide",
    "/ai-toolkit",
    "/ai-toolkit/access-needs-profiler",
    "/ai-toolkit/letter-builder",
    "/ai-toolkit/evidence-checklist",
    "/ai-toolkit/article-companion",
    "/ai-toolkit/venue-questions",
    "/contact",
    "/corrections",
    "/complaints",
    "/methodology",
    "/about",
    "/blog",
    "/glossary",
    "/directory",
    "/laws-guidance",
    "/help-cards",
    "/legal/privacy",
    "/legal/terms",
  ].map((path) => ({
    url: `${base}${path}`,
  }));

  const blogRoutes = posts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
  }));

  const adviceRoutes = articles.map((article) => ({
    url: `${base}/advice/${article.slug}`,
    lastModified: Number.isFinite(Date.parse(article.updated)) ? new Date(article.updated) : undefined,
  }));

  const venueRoutes = VENUES.filter(v => v.verification !== "demo").map((venue) => ({
    url: `${base}/venue/${venue.slug}`,
    lastModified: Number.isFinite(Date.parse(venue.lastUpdated)) ? new Date(venue.lastUpdated) : undefined,
  }));

  const helpCardRoutes = getPublishedHelpCards().map((card) => ({
    url: `${base}/help-cards/${card.slug}`,
  }));

  return [
    ...staticRoutes,
    ...blogRoutes,
    ...adviceRoutes,
    ...venueRoutes,
    ...helpCardRoutes,
  ];
}
