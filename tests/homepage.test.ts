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
      "Start with the fundamentals", "The seven-stage loan lifecycle", "Continue your reading",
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

  it("distinguishes Community Review reading and established reading by stage", () => {
    const rows = [...html.matchAll(/<li\b[^>]*>[\s\S]*?<\/li>/g)];
    const review = rows.filter(([row]) => row.includes("Community Review reading available"));
    expect(review).toHaveLength(7);
    expect(review[0][0]).toContain("CRE fundamentals");
    expect(review[1][0]).toContain("Origination &amp; screening");
    expect(review[2][0]).toContain("Financial analysis");
    expect(review[3][0]).toContain("Underwriting &amp; sizing");
    expect(review[4][0]).toContain("Credit review");
    expect(review[5][0]).toContain("Closing &amp; funding");
    expect(review[6][0]).toContain("Servicing &amp; resolution");
    const published = rows.filter(([row]) => row.includes("Published reading available"));
    expect(published).toHaveLength(2);
    expect(published[0][0]).toContain("Financial analysis");
    expect(published[1][0]).toContain("Underwriting &amp; sizing");
  });

  it("links featured articles only through their public canonical paths", () => {
    const allowed = new Set(readableArticles(catalog).map(article => article.href));
    const links = [...html.matchAll(/href="(\/content\/[^"]+)"/g)].map(match => match[1]);
    expect(links).toHaveLength(9);
    expect(links[0]).toBe("/content/learn/what-is-commercial-real-estate");
    expect(links.slice(1).every(link => allowed.has(link))).toBe(true);
    expect(html).toContain('href="/library"');
    expect(html).toMatch(/href="\/loan-lifecycle#fundamentals-reading"[^>]*>Start the learning path/);
    expect(html).toContain("Guide 1 · What Is Commercial Real Estate?");
    expect(html).toContain("Guide 2 · Understanding the CRE Lending Ecosystem");
    expect(html).toContain('href="#underwriting-preview"');
    expect(html).toContain('href="#property-lab"');
  });
});
