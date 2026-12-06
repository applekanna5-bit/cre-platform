import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lifecycle, recommendedReading, specializations } from "@/config/learning";
import { articleRoute, buildCatalog, isCommunityReview, resolveRelationships } from "@/content/catalog";
import { projectDeliveryCatalog } from "@/content/delivery";
import { discoverContent } from "@/content/discovery";
import { parseArticleMetadata, parseSources } from "@/content/validation";
import { publicArticles, readableArticles } from "@/content/publication";
import { productionArticlePaths } from "../scripts/release-start.mts";
import manifest from "../docs/editorial-ux/financial-analysis-credit-manifest.json";

const editorial = "docs/editorial-ux";
const draftFolders = [
  "wp04b/property-types", "wp04c/financing", "platform/agency",
  "platform/financing", "platform/property-types", "platform/underwriting",
];
const mode = { fixturesEnabled: false, editorialPreviewEnabled: false };
const json = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, "utf8"));

describe("financial analysis and credit release preparation", () => {
  it("preserves all five reviewed bodies and keeps the other 18 drafts out of public delivery", async () => {
    const [base, draftsByFolder, recordsByPacket] = await Promise.all([
      discoverContent("content"),
      Promise.all(draftFolders.map(async folder => {
        const directory = join(editorial, folder);
        const files = await readdir(directory);
        const sidecars = files.filter(file => file.endsWith(".json"));
        expect(files.sort()).toEqual(sidecars.flatMap(file => [file, file.replace(/\.json$/, ".mdx")]).sort());
        return Promise.all(sidecars.map(async file => {
          const path = join(directory, file);
          return { path, input: parseArticleMetadata(await json(path), path) };
        }));
      })),
      Promise.all(["wp04b", "wp04c", "platform"].map(async packet =>
        parseSources(await json(join(editorial, packet, "source-records.json"))))),
    ]);
    const drafts = draftsByFolder.flat();
    const sources = new Map(base.catalog.sources.map(source => [source.id, source]));
    for (const source of recordsByPacket.flat()) {
      if (!sources.has(source.id)) sources.set(source.id, source);
    }
    const selected = new Map(manifest.articles.map(entry => [entry.id, entry]));
    const protectedDrafts = drafts.filter(doc => !selected.has(doc.input.id));
    const inputs = [...base.documents.map(doc => doc.metadata), ...protectedDrafts.map(doc => doc.input)];
    const catalog = buildCatalog(inputs, [...sources.values()], base.catalog.knowledge, base.catalog.cases);
    const baseline = projectDeliveryCatalog(base.catalog, mode);
    expect(publicArticles(baseline)).toHaveLength(8);
    expect(readableArticles(baseline).filter(article => article.communityReview)).toHaveLength(10);
    expect(baseline.articles.map(articleRoute).sort()).toEqual(productionArticlePaths);
    expect(drafts).toHaveLength(23);
    expect(protectedDrafts).toHaveLength(18);
    expect(drafts.every(({ input }) => input.status === "draft")).toBe(true);
    expect(projectDeliveryCatalog(catalog, mode)).toEqual(baseline);
    expect(manifest.status).toBe("pending-independent-approval");
    expect(manifest.articles).toHaveLength(5);
    expect(recommendedReading(manifest.articles.map(entry => entry.id)).map(article => article.href))
      .toEqual(manifest.articles.map(entry => entry.canonical));

    for (const entry of manifest.articles) {
      const draft = drafts.find(({ input }) => input.id === entry.id)!;
      const article = catalog.articles.find(item => item.id === entry.id)!;
      const path = join(editorial, entry.draft);
      expect(draft.path).toBe(path + ".json");
      expect(articleRoute(article)).toBe(entry.canonical);
      expect(isCommunityReview(article)).toBe(true);
      expect(article.reviewer).toBeUndefined();
      expect(article.publishedDate).toBeUndefined();
      expect(lifecycle.filter(stage => stage.articles.some(id => id === entry.id)).map(stage => stage.id))
        .toEqual([entry.lifecycle]);
      expect(specializations.filter(topic => topic.articles.some(id => id === entry.id)).map(topic => topic.id))
        .toEqual([manifest.specialization]);

      const body = (await readFile(path + ".mdx", "utf8")).replaceAll("\r\n", "\n");
      expect((await readFile(entry.canonical.slice(1) + ".mdx", "utf8")).replaceAll("\r\n", "\n")).toBe(body);
      expect(new Set([...body.matchAll(/<SourceNote sourceId="([^"]+)"/g)].map(match => match[1])))
        .toEqual(new Set(draft.input.sourceIds));
      expect(article.sources.map(source => source.id)).toEqual(draft.input.sourceIds);
      for (const id of entry.deferArticleLinks) expect(article.relationships.map(link => link.target.id)).not.toContain(id);
      expect(resolveRelationships(article, baseline).every(link => link.href)).toBe(true);
    }
    for (const id of manifest.addSourceIds) expect(base.catalog.sources.find(source => source.id === id)).toBeDefined();
  });
});
