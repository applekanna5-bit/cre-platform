import { pageMetadata } from "@/seo/metadata";
import { catalog } from "@/content/.generated";
import { readableArticles, type PublicArticle } from "@/content/publication";
import { ArticleList } from "@/components/content/article-list";
import { Container } from "@/components/ui/primitives";
import { SearchForm } from "@/components/search/search-form";

export const metadata = pageMetadata("library");

const categories = {
  learn: "CRE Fundamentals",
  underwriting: "Underwriting",
  "property-types": "Property Types",
  financing: "Financing, Markets and Servicing",
  agency: "Agency Lending",
  modeling: "Financial Modeling",
  resources: "Resources",
  insights: "Insights",
} satisfies Record<PublicArticle["domain"], string>;

export default function LibraryPage() {
  const articles = readableArticles(catalog);
  const sections = [
    { id: "published-research", title: "Published research and guides", articles: articles.filter(article => !article.communityReview) },
    { id: "community-review", title: "Community Review editions", articles: articles.filter(article => article.communityReview) },
  ];
  return <Container className="py-7 sm:py-10">
    <header className="rounded-panel border border-border bg-elevated p-6 sm:p-8">
      <h1 className="font-editorial text-4xl text-accent sm:text-5xl">Research library</h1>
      <p className="mt-3 max-w-[65ch] text-muted">Find practical guides to commercial real estate, from property cash flow and underwriting to financing, closing and servicing.</p>
      <SearchForm id="library-query" label="Search the library" />
    </header>
    <nav aria-label="Library sections" className="my-3 flex flex-wrap gap-x-5">
      {sections.map(section => <a key={section.id} className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline-offset-4 hover:underline" href={`#${section.id}`}>{section.title}</a>)}
    </nav>
    {sections.filter(section => section.articles.length).map(section => <section key={section.id} aria-labelledby={section.id} className="mb-8 border-t border-border pt-5">
      <h2 id={section.id} className="font-editorial text-3xl text-accent">{section.title}</h2>
      {section.id === "community-review" && <p className="mt-2 text-muted">Independent practitioner approval is pending. Each guide includes an email link for feedback.</p>}
      {Object.entries(categories).map(([domain, title]) => {
        const group = section.articles.filter(article => article.domain === domain);
        if (!group.length) return null;
        const id = `${section.id}-${domain}`;
        return <div key={domain} className="mt-5">
          <h3 id={id} className="mb-2 font-semibold text-accent">{title}</h3>
          <ArticleList articles={group} labelId={id} nested />
        </div>;
      })}
    </section>)}
  </Container>;
}
