import Link from "next/link";
import type { PublicArticle } from "@/content/publication";

type CardArticle = Pick<PublicArticle, "id" | "href" | "title" | "description" | "communityReview">
  & Partial<Pick<PublicArticle, "publishedDate" | "needsReview">>;

/** Discovery consumes only public articles or results from the public search index. */
export function ArticleList({ articles, labelId, nested = false, ordered = false, numbered = false, firstLabel }: {
  articles: readonly CardArticle[];
  labelId?: string;
  nested?: boolean;
  ordered?: boolean;
  numbered?: boolean;
  firstLabel?: string;
}) {
  if (!articles.length) return <p className="py-4 text-muted">Published research will appear here when available.</p>;

  const List = ordered ? "ol" : "ul";
  const Heading = nested ? "h4" : "h3";
  return <List role={numbered ? "list" : undefined} aria-labelledby={labelId} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {articles.map((article, index) => <li key={article.id} className="flex min-w-0 flex-col rounded-panel border border-border bg-elevated p-4 hover:border-steel focus-within:border-steel sm:p-5">
      {numbered ? <p className="mb-1 text-xs font-semibold text-copper-text"><span className="sr-only">Reading step </span>{index + 1}{index === 0 && firstLabel && ` · ${firstLabel}`}</p>
        : index === 0 && firstLabel && <p className="mb-2 text-xs font-semibold text-copper-text">{firstLabel}</p>}
      <Heading className="text-base leading-snug font-semibold text-accent">
        <Link href={article.href} className="inline-flex min-h-11 items-center gap-2 rounded-sm underline decoration-border-strong underline-offset-4 hover:decoration-current">
          <span>{article.title}</span><span aria-hidden="true" className="shrink-0 text-sm text-muted">↗</span>
        </Link>
      </Heading>
      <p className="mt-2 text-sm leading-relaxed text-muted">{article.description}</p>
      {(article.publishedDate || article.communityReview || article.needsReview) && <p className="mt-auto flex flex-wrap items-center gap-2 pt-3 text-xs text-muted">
        {article.publishedDate && <span>Published <time dateTime={article.publishedDate}>{article.publishedDate}</time></span>}
        {article.communityReview && <span className="rounded-tag bg-surface px-2 py-1 font-semibold text-teal">Community Review Edition</span>}
        {article.needsReview && <span className="font-semibold text-warning">Awaiting review</span>}
      </p>}
    </li>)}
  </List>;
}
