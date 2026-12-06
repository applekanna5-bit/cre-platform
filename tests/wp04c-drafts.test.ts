import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { articleRoute, isCommunityReview, resolveRelationships } from "@/content/catalog";
import { compileArticle } from "@/content/compile";
import { discoverContent } from "@/content/discovery";
import { parseArticleMetadata, parseSources } from "@/content/validation";

const editorial = "docs/editorial-ux";
const packet = join(editorial, "wp04c");
const domain = "financing";

async function readJson(file: string): Promise<unknown> {
  return JSON.parse(await readFile(file, "utf8"));
}

async function readDrafts(folder: string) {
  const files = await readdir(folder);
  const drafts = await Promise.all(files.filter(file => file.endsWith(".json")).map(async file => {
    const path = join(folder, file);
    const metadata = parseArticleMetadata(await readJson(path), path);
    expect(file).toBe(metadata.slug + ".json");
    const body = await readFile(join(folder, metadata.slug + ".mdx"), "utf8");
    return { metadata, body };
  }));
  expect(files.sort()).toEqual(drafts.flatMap(({ metadata }) =>
    [metadata.slug + ".json", metadata.slug + ".mdx"]).sort());
  return drafts;
}

describe("WP04C lifecycle drafts", () => {
  it("compiles each reviewed WP04C body with public sources and related reading", async () => {
    const [{ catalog }, drafts, sourceC] = await Promise.all([
      discoverContent("content"),
      readDrafts(join(packet, domain)),
      readJson(join(packet, "source-records.json")),
    ]);

    expect(drafts.map(({ metadata }) => metadata.id).sort()).toEqual([
      "WP04C-01", "WP04C-02", "WP04C-03", "WP04C-04", "WP04C-05",
    ]);
    for (const source of parseSources(sourceC)) expect(catalog.sources.find(item => item.id === source.id)).toEqual(source);
    const publicPaths = new Set(catalog.articles.map(articleRoute));
    for (const { metadata, body } of drafts) {
      expect(metadata).toMatchObject({ domain, developmentFixture: false, status: "draft" });
      expect(metadata.reviewer).toBeUndefined();
      expect(metadata.lastReviewedDate).toBeUndefined();
      expect(metadata.publishedDate).toBeUndefined();
      const article = catalog.articles.find(item => item.id === metadata.id)!;
      expect(isCommunityReview(article)).toBe(true);
      expect((await compileArticle(body, article, catalog)).headings.length).toBeGreaterThanOrEqual(4);
      const citations = [...body.matchAll(/<SourceNote sourceId="([^"]+)"/g)].map(match => match[1]);
      expect(new Set(citations)).toEqual(new Set(metadata.sourceIds));
      const reading = resolveRelationships(article, catalog);
      expect(reading.some(link => link.target.id.startsWith("WP04C-"))).toBe(true);
      expect(reading.every(link => link.href && publicPaths.has(link.href))).toBe(true);
    }
  });

  it("reconciles the fictional loan through credit, settlement and the first bill", () => {
    const principal = 5_000_000;
    const annualDebtService = 350_000;
    const cashFlow = 490_000;
    const stressedCashFlow = cashFlow - 105_000;
    expect(cashFlow / annualDebtService).toBe(1.4);
    expect(stressedCashFlow / annualDebtService).toBe(1.1);
    expect(cashFlow - annualDebtService).toBe(140_000);
    expect(stressedCashFlow - annualDebtService).toBe(35_000);
    expect((100 * principal / 7_800_000).toFixed(1)).toBe("64.1");

    const availableSupport = 2_400_000 - 500_000 - 700_000;
    expect(availableSupport).toBe(1_200_000);
    expect(availableSupport - 900_000).toBe(300_000);

    const roofEscrow = 120_000;
    const settlementUses = 8_000_000 + 80_000 + roofEscrow;
    expect(settlementUses).toBe(8_200_000);
    expect(settlementUses - principal).toBe(3_200_000);
    expect((annualDebtService / 12).toFixed(2)).toBe("29166.67");
    expect((annualDebtService / 12 + 2_000).toFixed(2)).toBe("31166.67");
  });
});
