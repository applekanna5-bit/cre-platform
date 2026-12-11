import Link from "next/link";
import { pageMetadata } from "@/seo/metadata";
import { catalog } from "@/content/.generated";
import { readableArticles, type PublicArticle } from "@/content/publication";
import { recommendedReading, specializations } from "@/config/learning";
import { ArticleList } from "@/components/content/article-list";
import { Container } from "@/components/ui/primitives";
import { SearchForm } from "@/components/search/search-form";

export const metadata = pageMetadata("library");

const categories = [
  { id: "all", title: "All guides" },
  { id: "learn", title: "CRE Fundamentals" },
  ...specializations.map(({ id, title }) => ({ id, title })),
];
const servicingIds = specializations.find(topic => topic.id === "servicing")?.articles ?? [];
const servicing = new Set<string>(servicingIds);

function primaryCategory(article: PublicArticle) {
  if (servicing.has(article.id)) return "servicing";
  return article.domain === "financing" || article.domain === "agency" ? "financing-markets" : article.domain;
}

export default async function LibraryPage({ searchParams }: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { category } = await searchParams;
  const selected = categories.find(item => item.id === category) ?? categories[0];
  const articles = selected.id === "servicing" ? recommendedReading(servicingIds)
    : readableArticles(catalog).filter(article => selected.id === "all" || primaryCategory(article) === selected.id);
  const sections = [
    { id: "published-research", title: "Published research and guides", articles: articles.filter(article => !article.communityReview) },
    { id: "community-review", title: "Community Review editions", articles: articles.filter(article => article.communityReview) },
  ];
  return <Container className="py-7 sm:py-10">
    <header className="grid items-end gap-4 rounded-panel border border-border bg-elevated p-6 md:grid-cols-2">
      <div>
        <h1 className="font-editorial text-4xl text-accent">Research library</h1>
        <p className="mt-2 max-w-[55ch] text-muted">Find practical guides to commercial real estate, from property cash flow and underwriting to financing, closing and servicing.</p>
      </div>
      <SearchForm id="library-query" label="Search the full library" />
    </header>
    <p className="mt-4 text-sm text-muted"><strong className="text-accent">Start here</strong> <Link href="/loan-lifecycle" className="ml-2 inline-flex min-h-11 items-center text-accent underline underline-offset-4">Follow the seven-stage loan lifecycle</Link></p>
    <nav aria-label="Library categories" className="my-4">
      <ul className="flex flex-wrap gap-2">
        {categories.map(item => <li key={item.id}>
          <Link href={item.id === "all" ? "/library" : `/library?category=${item.id}`}
            aria-current={item.id === selected.id ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-control border border-border bg-elevated px-3 text-sm font-semibold text-accent hover:border-steel aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-on-accent">
            {item.title}
          </Link>
        </li>)}
      </ul>
    </nav>
    <p className="mb-4 text-sm text-muted">{selected.title} <span aria-hidden="true">·</span> {articles.length} {articles.length === 1 ? "guide" : "guides"}</p>
    {!articles.length && <p className="text-muted">No guides are available in this category yet.</p>}
    {sections.filter(section => section.articles.length).map(section => <section key={section.id} aria-labelledby={section.id} className="mb-6 border-t border-border pt-4">
      <h2 id={section.id} className="font-editorial text-2xl text-accent">{section.title}</h2>
      {section.id === "community-review" && <p className="mt-1 text-sm text-muted">Independent practitioner approval is pending. Each guide includes an email link for feedback.</p>}
      <div className="mt-3"><ArticleList articles={section.articles} labelId={section.id} /></div>
    </section>)}
  </Container>;
}
