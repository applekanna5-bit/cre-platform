import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LoanLifecyclePage from "@/app/loan-lifecycle/page";
import SpecializationsPage from "@/app/specializations/page";
import { SiteFooter } from "@/components/site-footer";
import { catalog } from "@/content/.generated";
import { lifecycle as stages } from "@/config/learning";
import { readableArticles } from "@/content/publication";

describe("published underwriting availability", () => {
  it("assigns each published article to its principal lifecycle stage", () => {
    expect(stages.map(stage => stage.articles)).toEqual([
      ["WP04A-01", "WP04A-02", "WP04A-03", "WP04B-01", "WP04B-02", "WP04B-03", "platform-student-senior", "platform-commercial-leases", "platform-hospitality"],
      ["WP04A-04", "WP04A-05", "platform-lenders", "platform-transition-loans"], ["phase2a-gpr-egi", "CRE-006", "CRE-007", "CRE-008", "CRE-011", "platform-expenses", "platform-reserves"],
      ["CRE-015", "CRE-018", "CRE-025", "platform-sizing"], ["WP04C-01", "WP04C-02", "WP04C-03"], ["WP04C-04", "WP04C-05", "platform-loan-sales", "platform-cmbs"],
      ["platform-servicing-roles", "platform-servicing-operations", "platform-assumptions", "platform-workouts"],
    ]);
  });

  it("keeps published and review articles accessible from the lifecycle and specializations", () => {
    const articles = readableArticles(catalog);
    expect(articles.map(article => article.id).sort()).toEqual([
      "CRE-006", "CRE-007", "CRE-008", "CRE-011", "CRE-015", "CRE-018", "CRE-025",
      "WP04A-01", "WP04A-02", "WP04A-03", "WP04A-04", "WP04A-05", "WP04B-01", "WP04B-02", "WP04B-03",
      "WP04C-01", "WP04C-02", "WP04C-03", "WP04C-04", "WP04C-05", "phase2a-gpr-egi", "platform-assumptions", "platform-cmbs", "platform-commercial-leases", "platform-expenses",
      "platform-hospitality", "platform-lenders", "platform-loan-sales", "platform-reserves", "platform-servicing-operations", "platform-servicing-roles",
      "platform-sizing", "platform-student-senior", "platform-transition-loans", "platform-workouts",
    ]);
    const lifecycle = renderToStaticMarkup(createElement(LoanLifecyclePage));
    const specializations = renderToStaticMarkup(createElement(SpecializationsPage));
    for (const html of [lifecycle, specializations]) {
      for (const article of articles) expect(html).toContain(`href="${article.href}"`);
      const hrefs = [...html.matchAll(/href="(\/content\/[^"]+)"/g)].map(match => match[1]);
      expect(hrefs.every(href => articles.some(article => article.href === href))).toBe(true);
    }
    expect(lifecycle.match(/<h2\b/g)).toHaveLength(7);
    expect(lifecycle.match(/1 · Start here<\/p>/g)).toHaveLength(7);

    for (const html of [specializations, lifecycle]) {
      const servicing = html.split('aria-labelledby="servicing"')[1];
      const links = [...servicing.matchAll(/href="(\/content\/[^"]+)"/g)].map(match => match[1]);
      const expected = [
        "loan-boarding-and-transition-to-servicing",
        "commercial-mortgage-servicing-roles",
        "commercial-mortgage-servicing-operations",
        "commercial-mortgage-assumptions-and-transfers",
        "commercial-mortgage-workouts-and-resolution",
        "commercial-mortgage-loan-closing-and-funding",
        "whole-loan-sales-and-securitization",
        "cmbs-pooling-tranches-and-reporting",
      ];
      expect(links.map(link => link.split("/").at(-1))).toEqual(html === specializations
        ? expected
        : [expected[1], expected[2], expected[4], expected[3], ...expected.slice(5)]);
    }
    expect(specializations).toContain("Related underwriting");
    expect(specializations).toContain("Financing practice and capital markets");
    for (const stage of stages) {
      expect(lifecycle.includes(`aria-labelledby="${stage.id}-reading"`)).toBe(stage.articles.length > 0);
    }
    expect(stages.map(stage => stage.title)).toEqual([
      "CRE Fundamentals and Property Types", "Loan Request and Preliminary Screening",
      "Rent Roll, T-12 and Financial Analysis", "Underwriting, NOI and Loan Sizing",
      "Credit Review, Third-Party Reports and Approval", "Closing and Funding",
      "Loan Servicing, Asset Management and Special Servicing",
    ]);
    expect(lifecycle).toContain('href="/specializations#financing-markets"');
    expect(specializations).toContain("Whole-Loan Sales and Securitization");
  });

  it("keeps the targeted reading handoffs in the public catalog", () => {
    const publicIds = new Set(readableArticles(catalog).map(article => article.id));
    const handoffs = [
      ["phase2a-gpr-egi", "CRE-006"],
      ["CRE-006", "phase2a-gpr-egi"],
      ["CRE-007", "CRE-011"],
      ["WP04A-01", "platform-expenses"],
      ["WP04A-02", "platform-servicing-roles"],
      ["WP04C-01", "WP04C-03"],
    ];
    for (const [from, to] of handoffs) {
      const article = catalog.articles.find(item => item.id === from);
      expect(publicIds.has(to)).toBe(true);
      expect(article?.relationships?.filter(relationship =>
        relationship.target.kind === "article" && relationship.target.id === to)).toHaveLength(1);
    }
  });

  it("reports eight published guides and keeps trust links in the footer", () => {
    const footer = renderToStaticMarkup(createElement(SiteFooter));
    expect(footer).toContain("8 published articles available in the library.");
    expect(footer).toContain('href="/about"');
    expect(footer).toContain('href="/editorial-standards"');
  });
});
