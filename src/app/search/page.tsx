import { pageMetadata } from "@/seo/metadata";
import Link from "next/link";
import { catalog } from "@/content/.generated";
import { readableArticles } from "@/content/publication";
import { ArticleList } from "@/components/content/article-list";
import { searchDocuments as index } from "@/content/.generated/search";
import { normalizeSearch, searchDocuments, searchQuery } from "@/search/engine";
import { SearchForm } from "@/components/search/search-form";
import { Container, Eyebrow, Section } from "@/components/ui/primitives";

export const metadata = pageMetadata("search");

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const query = searchQuery((await searchParams).q);
  const hasQuery = !!normalizeSearch(query);
  const results = searchDocuments(index, query);
  const byId = new Map(readableArticles(catalog).map(article => [article.id, article]));
  const articles = results.flatMap(result => {
    const article = byId.get(result.id);
    return article ? [article] : [];
  });
  return <Container>
    <Section aria-labelledby="search-title" className="border-b border-border">
      <Eyebrow>CRE / Research discovery</Eyebrow>
      <h1 id="search-title" className="mt-4 font-editorial text-display">Search the research</h1>
      <p className="mt-5 max-w-[55ch] text-lg text-muted">Search the full library for CRE concepts, guides and worked examples.</p>
      <SearchForm id="research-query" query={query} />
    </Section>
    <Section aria-labelledby="results-title">
      <h2 id="results-title" className="font-editorial text-3xl">{hasQuery ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "Explore research"}</h2>
      {hasQuery ? <p className="mt-3 text-sm text-muted">For “{query}”</p> : <p className="mt-4 text-muted">Enter a concept or phrase to search article titles, topics, headings, and explanations.</p>}
      {hasQuery && !results.length && <p className="mt-6 max-w-[55ch] text-muted">No research matches your search. Try a broader term such as NOI, T-12, or rent roll, or browse the library.</p>}
      {articles.length > 0 && <div className="mt-4"><ArticleList articles={articles} labelId="results-title" ordered /></div>}
      <Link href="/library" className="mt-7 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Browse the research library →</Link>
    </Section>
  </Container>;
}
