import { pageMetadata } from "@/seo/metadata";
import Link from "next/link";
import { catalog } from "@/content/.generated";
import { readableArticles } from "@/content/publication";
import { ArticleList } from "@/components/content/article-list";
import { Container, Eyebrow, Section } from "@/components/ui/primitives";
import { SearchForm } from "@/components/search/search-form";

export const metadata = pageMetadata("library");

export default function LibraryPage() {
  const articles = readableArticles(catalog);
  const published = articles.filter(article => !article.communityReview);
  const communityReview = articles.filter(article => article.communityReview);
  return <Container>
    <Section aria-labelledby="library-title" className="border-b-2 border-copper">
      <Link href="/" className="mb-6 inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-4">Home</Link>
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div><Eyebrow>CRE / Research & analysis</Eyebrow><h1 id="library-title" className="mt-4 font-editorial text-display">Research library</h1></div>
        <p className="max-w-[48ch] text-lg text-muted lg:self-end">Explore practical guides to property financials and underwriting. Build the context behind the numbers and the judgment behind the decision.</p>
      </div>
      <SearchForm id="library-query" />
    </Section>
    <Section aria-labelledby="research-heading">
      <h2 id="research-heading" className="mb-7 font-editorial text-3xl">Published research and guides</h2>
      <ArticleList articles={published} />
    </Section>
    {communityReview.length > 0 && <Section aria-labelledby="community-review" className="border-t border-border">
      <h2 id="community-review" className="font-editorial text-3xl">Community Review editions</h2>
      <p className="mt-3 mb-7 text-muted">Independent practitioner approval is pending. Each guide includes an email link for feedback.</p>
      <ArticleList articles={communityReview} />
    </Section>}
  </Container>;
}
