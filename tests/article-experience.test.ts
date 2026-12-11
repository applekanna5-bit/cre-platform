import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArticleTemplate } from "@/components/content/article-template";
import { articleHeadings, catalog, embeddedCases } from "@/content/.generated";
import { isCommunityReview, isPubliclyReadable } from "@/content/catalog";
import { lifecycle, nextLifecycleGuide } from "@/config/learning";
import { articleBreadcrumbs } from "@/seo/structured-data";

describe("article reading controls", () => {
  it("gives each published article its lifecycle stage and a native outline before the body", () => {
    let labeled = 0;
    let complete = 0;
    for (const article of catalog.articles.filter(isPubliclyReadable)) {
      const stageIndex = lifecycle.findIndex(topic => topic.recommended.some(id => id === article.id));
      const stage = lifecycle[stageIndex] ?? lifecycle.find(topic => topic.articles.some(id => id === article.id));
      const html = renderToStaticMarkup(createElement(ArticleTemplate, {
        article, catalog, headings: articleHeadings[article.id], embeddedCases: embeddedCases[article.id],
        breadcrumbs: articleBreadcrumbs(article),
      }, createElement("p", null, "Article body marker")));
      expect(stage).toBeDefined();
      expect(html).toContain(`href="/loan-lifecycle#${stage?.id}"`);
      expect(html).toContain('href="/library"');
      expect(html).toContain('href="#article-title"');
      expect(html.indexOf("<summary>On this page</summary>")).toBeGreaterThan(-1);
      expect(html.indexOf("<summary>On this page</summary>")).toBeLessThan(html.indexOf("Article body marker"));
      expect(html.match(/<summary>On this page<\/summary>/g)).toHaveLength(1);
      expect(html.indexOf("<summary>Editorial details</summary>")).toBeGreaterThan(html.indexOf("Article body marker"));
      if (isCommunityReview(article)) {
        expect(html).toContain("Independent practitioner approval is pending.");
        expect(html).toContain("mailto:feedback@thecreledger.com?subject=");
      }
      const intro = html.split("</header>")[0];
      const stageHref = `href="/loan-lifecycle#${stage?.id}"`;
      if (stageIndex >= 0) {
        labeled++;
        const guideIndex = stage!.recommended.findIndex(id => id === article.id);
        expect(intro).toContain(`Stage ${stageIndex + 1} · Guide ${guideIndex + 1} of ${stage!.recommended.length}`);
        expect(intro).not.toContain(stageHref);
        expect(html.indexOf('href="#article-next-guide"')).toBeLessThan(html.indexOf("Article body marker"));
        expect(html).toContain('href="#article-next-guide"');
        expect(html).toContain('id="article-next-guide" tabindex="-1"');
      } else {
        expect(intro).not.toMatch(/Guide \d+ of \d+/);
        expect(intro).toContain(stageHref);
        expect(html.split(stageHref)).toHaveLength(3);
        expect(html).not.toContain('href="#article-next-guide"');
      }
      const nextGuide = nextLifecycleGuide(article.id);
      const continuation = html.match(/<nav aria-labelledby="article-next-guide"[^>]*>([\s\S]*?)<\/nav>/);
      if (nextGuide) {
        expect(continuation?.[1]).toContain(`href="${nextGuide.href}"`);
        expect(continuation?.[1]).toContain("Next in the lifecycle path");
        expect(html.split(`href="${nextGuide.href}"`)).toHaveLength(2);
      } else if (stageIndex >= 0) {
        complete++;
        expect(continuation?.[1]).toContain("completed the learning path");
        expect(continuation?.[1]).toContain('href="/library"');
      } else {
        expect(continuation).toBeNull();
      }
      expect(html.match(/id="article-relationships"/g)?.length ?? 0).toBeLessThanOrEqual(1);
      expect(html).not.toContain("Not available");
    }
    expect(labeled).toBe(23);
    expect(complete).toBe(1);
  });
});
