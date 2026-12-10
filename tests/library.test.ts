import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import LibraryPage from "@/app/library/page";
import SpecializationsPage from "@/app/specializations/page";
import { catalog } from "@/content/.generated";
import { readableArticles } from "@/content/publication";
import { ArticleList } from "@/components/content/article-list";

vi.mock("@/components/design-preview/living-ledger/assets/living-ledger-multifamily.webp", () => ({ default: {
  src: "/_next/static/media/living-ledger-multifamily.webp", width: 1536, height: 1024,
  blurDataURL: "data:image/webp;base64,UklGRg==",
} }));

async function renderLibrary(category?: string | string[]) {
  return renderToStaticMarkup(await LibraryPage({ searchParams: Promise.resolve({ category }) }));
}

describe("Public research discovery", () => {
  it("links every public article from the library and specializations, excluding nonpublic articles", async () => {
    const articles = readableArticles(catalog);
    expect(articles).toHaveLength(35);
    for (const html of [await renderLibrary(), renderToStaticMarkup(createElement(SpecializationsPage))]) {
      for (const article of articles) expect(html).toContain(`href="${article.href}"`);
      for (const article of catalog.articles.filter(item => !articles.some(publicItem => publicItem.id === item.id))) {
        expect(html).not.toContain(article.slug);
        expect(html).not.toContain(article.title);
      }
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html).not.toContain("sourceIds");
    }
  });

  it("supports an empty library and visibly identifies articles awaiting review", () => {
    expect(renderToStaticMarkup(createElement(ArticleList, { articles: [] }))).toContain("Published research will appear here");
    const html = renderToStaticMarkup(createElement(ArticleList, { articles: [{ ...readableArticles(catalog).find(article => article.publishedDate)!, needsReview: true }] }));
    expect(html).toContain("Awaiting review");
    expect(html).toContain('dateTime="');
  });

  it("separates review editions from published reading", async () => {
    const html = await renderLibrary();
    const [published, review] = html.split(/<section\b[^>]*aria-labelledby="community-review"/);
    expect(published).toContain("Published research and guides");
    expect(review).toContain("Independent practitioner approval is pending.");
    for (const article of readableArticles(catalog)) {
      const link = `href="${article.href}"`;
      expect(article.communityReview ? review : published).toContain(link);
      expect(article.communityReview ? published : review).not.toContain(link);
    }
  });
  it("uses bookmarkable categories and keeps each guide in one primary category", async () => {
    const expected = { learn: 3, underwriting: 11, "property-types": 6, "financing-markets": 10, servicing: 5 };
    const links = new Set<string>();
    for (const [category, count] of Object.entries(expected)) {
      const html = await renderLibrary(category);
      expect(html).toContain('href="/library?category='+category+'"');
      expect(html.match(/aria-current="page"/g)).toHaveLength(1);
      const urls = [...html.matchAll(/href="(\/content\/[^"]+)"/g)].map(match => match[1]);
      expect(urls).toHaveLength(count);
      for (const url of urls) {
        expect(links.has(url)).toBe(false);
        links.add(url);
      }
    }
    expect(links.size).toBe(35);
    const servicing = await renderLibrary("servicing");
    expect([...servicing.matchAll(/href="(\/content\/[^"]+)"/g)].map(match => match[1].split("/").at(-1))).toEqual([
      "loan-boarding-and-transition-to-servicing", "commercial-mortgage-servicing-roles",
      "commercial-mortgage-servicing-operations", "commercial-mortgage-assumptions-and-transfers",
      "commercial-mortgage-workouts-and-resolution",
    ]);
    expect(await renderLibrary(["learn", "servicing"])).toEqual(await renderLibrary());
    expect(await renderLibrary("unknown")).toEqual(await renderLibrary());
  });
});
