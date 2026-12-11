import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { catalog } from "@/content/.generated";
import { readableArticles } from "@/content/publication";

describe("Design V1 homepage", () => {
  const html = renderToStaticMarkup(createElement(Home));

  it("renders the approved sections in order", () => {
    const titles = [
      "Understand a CRE loan, from request to resolution.",
      "Start with the fundamentals", "The seven-stage loan lifecycle", "Optional reading and practice",
      "Multifamily Underwriting Preview", "Complete Multifamily Underwriting Model",
    ];
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    const positions = titles.map(title => html.indexOf(`>${title}</`));
    expect(positions.every(position => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(html).not.toMatch(/laboratory|Local design study|Platform preview/i);
  });

  it("renders the same verified baseline in both views and preserves the full controls", () => {
    expect(html).toMatch(/id="preview-value"[^>]*>\$18,654,545/);
    expect(html).toMatch(/id="illustrative-value"[^>]*><span[^>]*><span[^>]*>\$18,654,545/);
    expect(html.match(/type="range"/g)).toHaveLength(4);
    expect(html.match(/type="number"/g)).toHaveLength(5);
    expect(html.match(/type="radio"/g)).toHaveLength(3);
    expect(html.match(/Reset to baseline/g)).toHaveLength(2);
    expect(html).not.toContain("64.8%");
    expect(html).not.toContain("1.43Ã—");
  });

  it("keeps the seven stage links in order and presents specializations separately", () => {
    const stageList = html.match(/<ol role="list">([\s\S]*?)<\/ol>/)?.[1] ?? "";
    expect([...stageList.matchAll(/href="\/loan-lifecycle#([^"]+)"/g)].map(match => match[1])).toEqual([
      "fundamentals", "origination", "financial-analysis", "loan-sizing", "credit-review", "closing", "servicing",
    ]);
    expect(html).not.toMatch(/(?:Published|Community Review) reading available/);
    expect(html).toContain('href="/specializations#financing-markets"');
    expect(html).toContain("Optional specialization");
    expect(html).toContain("Optional featured reading");
    expect(html).toContain("Research Library");
    expect(html).toContain("This optional example lets you practice financial analysis.");
  });

  it("links featured articles only through their public canonical paths", () => {
    const allowed = new Set(readableArticles(catalog).map(article => article.href));
    const links = [...html.matchAll(/href="(\/content\/[^"]+)"/g)].map(match => match[1]);
    expect(links).toHaveLength(9);
    expect(links[0]).toBe("/content/learn/what-is-commercial-real-estate");
    expect(links.slice(1).every(link => allowed.has(link))).toBe(true);
    expect(html).toContain('href="/library"');
    expect(html.match(/href="\/loan-lifecycle#fundamentals-reading"[^>]*>Start the learning path/g)).toHaveLength(1);
    expect(html).toContain("Guide 1 · What Is Commercial Real Estate?");
    expect(html).toContain("Guide 2 · Understanding the CRE Lending Ecosystem");
    expect(html).toContain('href="#underwriting-preview"');
    expect(html).toContain('href="#property-lab"');
  });
});
