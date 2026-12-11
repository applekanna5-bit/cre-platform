import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import LoanLifecyclePage from "@/app/loan-lifecycle/page";
import { articleComponents } from "@/components/content/mdx-components";
import { lifecycle, recommendedReading } from "@/config/learning";
import { articleHeadings, catalog, loaders } from "@/content/.generated";
import { illustrativePaymentConstants, sizingCeilings } from "@/learning/loan-sizing-example";

it("links the seven-stage sequence to the original stage definitions and reading", () => {
  const html = renderToStaticMarkup(createElement(LoanLifecyclePage));
  const navigation = html.match(/<nav aria-label="CRE Loan Lifecycle">([\s\S]*?)<\/nav>/)?.[1];
  expect(navigation).toContain('aria-labelledby="lifecycle-sequence"');
  expect([...navigation!.matchAll(/href="#([^"]+)"/g)].map(match => match[1]))
    .toEqual(lifecycle.map(stage => stage.id));
  for (const stage of lifecycle) {
    expect(html).toContain(`id="${stage.id}" tabindex="-1"`);
    expect(html).toContain(stage.description);
    for (const article of recommendedReading(stage.articles)) {
      expect(html).toContain(`href="${article.href}"`);
    }
  }
});

it("reproduces the article's two sizing scenarios using the separate cash flow bases", () => {
  const [base, lower] = illustrativePaymentConstants.map(sizingCeilings);
  expect(base[0].amount).toBeCloseTo(4_512_820.51, 2);
  expect(base[1].amount).toBe(4_550_000);
  expect(base[2].amount).toBeCloseTo(5_166_666.67, 2);
  expect(base[0].amount).toBe(Math.min(...base.map(ceiling => ceiling.amount)));
  expect(lower[0].amount).toBeCloseTo(4_888_888.89, 2);
  expect(lower[1].amount).toBe(Math.min(...lower.map(ceiling => ceiling.amount)));
  expect(lower[2].amount).toBe(base[2].amount);
});

it.each([
  ["platform-sizing", "sizing-comparison", "section-test-the-repayment-story"],
  ["WP04A-02", "lending-roles", "section-who-shapes-the-original-credit-decision"],
])("renders the %s visual in the existing compiled guide and keeps headings and citations", async (id, visual, section) => {
  const article = catalog.articles.find(item => item.id === id)!;
  const { default: Body } = await loaders[id]();
  const html = renderToStaticMarkup(createElement(Body, { components: articleComponents(article, catalog) }));
  expect(html.match(new RegExp(`<figure[^>]*aria-labelledby="${visual}"`, "g"))).toHaveLength(1);
  expect(html).toContain(`</figure><h2 id="${section}" tabindex="-1">`);
  for (const heading of articleHeadings[id]) expect(html).toContain(`id="${heading.id}"`);
  for (const source of article.sources) expect(html).toContain(`href="#source-${source.id}"`);
  if (id === "platform-sizing") {
    expect(html.match(/Binding constraint/g)).toHaveLength(1);
    for (const amount of ["$4.51", "$4.55", "$5.17", "$4.89"]) expect(html).toContain(amount + " million");
  } else {
    expect(html).toMatch(/Borrower and sponsor[\s\S]*?Originating lender[\s\S]*?Underwriting[\s\S]*?Credit approval[\s\S]*?Closing/);
    expect(html).toMatch(/Ownership paths depend on the execution[\s\S]*?Portfolio retention[\s\S]*?Sale or securitization[\s\S]*?Eligible agency purchase[\s\S]*?Loan servicing/);
    expect(html).toContain("If special-servicing transfer triggers are met");
  }
});