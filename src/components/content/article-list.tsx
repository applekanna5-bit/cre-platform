import Link from "next/link";
import type { PublicArticle } from "@/content/publication";

const difficultyNames = { foundational: "Foundation", intermediate: "Practitioner", advanced: "Institutional" };

/** Discovery consumes only the publication allowlist, never the internal catalog. */
export function ArticleList({ articles, labelId, nested = false }: { articles: readonly PublicArticle[]; labelId?: string; nested?: boolean }) {
  if (!articles.length) return <p className="py-4 text-muted">Published research will appear here when available.</p>;

  const Heading = nested ? "h4" : "h3";
  return <ul aria-labelledby={labelId} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {articles.map(article => <li key={article.id} className="flex min-w-0 flex-col rounded-panel border border-border bg-elevated p-5">
      <p className="text-xs font-semibold capitalize text-muted">{article.domain.replaceAll("-", " ")} <span aria-hidden="true">·</span> {difficultyNames[article.difficulty]}</p>
      <Heading className="mt-2 text-base leading-snug font-semibold text-accent"><Link href={article.href} className="underline-offset-4 hover:underline">{article.title} <span aria-hidden="true" className="font-sans text-sm">↗</span></Link></Heading>
      <p className="mt-2 text-sm text-muted">{article.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-xs text-muted">
        {article.publishedDate && <span>Published <time dateTime={article.publishedDate}>{article.publishedDate}</time></span>}
        {article.communityReview && <span className="rounded-tag bg-surface px-2 py-1 font-semibold text-teal">Community Review Edition</span>}
        {article.needsReview && <span className="font-semibold text-warning">Awaiting review</span>}
      </div>
    </li>)}
  </ul>;
}
