import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lifecycle, recommendedReading, specializations } from "@/config/learning";
import { articleRoute, buildCatalog, resolveRelationships } from "@/content/catalog";
import { compileArticle } from "@/content/compile";
import { projectDeliveryCatalog } from "@/content/delivery";
import { discoverContent } from "@/content/discovery";
import { parseArticleMetadata, parseSources } from "@/content/validation";
import { publicArticles, readableArticles } from "@/content/publication";
import manifest from "../docs/editorial-ux/financial-analysis-credit-manifest.json";

const editorial = "docs/editorial-ux";
const draftFolders = [
  "wp04b/property-types", "wp04c/financing", "platform/agency",
  "platform/financing", "platform/property-types", "platform/underwriting",
];
const mode = { fixturesEnabled: false, editorialPreviewEnabled: false };
const json = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, "utf8"));

describe("financial analysis and credit release preparation", () => {
  it("validates the five release pairs and keeps all 23 drafts out of public delivery", async () => {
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
    const inputs = [...base.documents.map(doc => doc.metadata), ...drafts.map(doc => doc.input)];
    const catalog = buildCatalog(inputs, [...sources.values()], base.catalog.knowledge, base.catalog.cases);
    const baseline = projectDeliveryCatalog(base.catalog, mode);
    expect(publicArticles(baseline)).toHaveLength(8);
    expect(readableArticles(baseline).filter(article => article.communityReview)).toHaveLength(5);
    expect(drafts).toHaveLength(23);
    expect(drafts.every(({ input }) => input.status === "draft")).toBe(true);
    expect(projectDeliveryCatalog(catalog, mode)).toEqual(baseline);
    expect(manifest.status).toBe("pending-independent-approval");
    expect(manifest.articles).toHaveLength(5);
    expect(recommendedReading(manifest.articles.map(entry => entry.id))).toEqual([]);

    const selected = new Map(manifest.articles.map(entry => [entry.id, entry]));
    const releaseIds = new Set([...baseline.articles.map(article => article.id), ...selected.keys()]);
    const newSources = new Set<string>();
    for (const entry of manifest.articles) {
      const draft = drafts.find(({ input }) => input.id === entry.id)!;
      const article = catalog.articles.find(item => item.id === entry.id)!;
      const path = join(editorial, entry.draft);
      expect(draft.path).toBe(path + ".json");
      expect(articleRoute(article)).toBe(entry.canonical);
      expect(article.reviewer).toBeUndefined();
      expect(article.publishedDate).toBeUndefined();
      expect(lifecycle.filter(stage => stage.articles.some(id => id === entry.id)).map(stage => stage.id))
        .toEqual([entry.lifecycle]);
      expect(specializations.filter(topic => topic.articles.some(id => id === entry.id)).map(topic => topic.id))
        .toEqual([manifest.specialization]);

      const body = await readFile(path + ".mdx", "utf8");
      expect((await compileArticle(body, article, catalog)).headings.length).toBeGreaterThan(2);
      expect(new Set([...body.matchAll(/<SourceNote sourceId="([^"]+)"/g)].map(match => match[1])))
        .toEqual(new Set(draft.input.sourceIds));
      for (const source of article.sources) {
        if (!base.catalog.sources.some(existing => existing.id === source.id)) newSources.add(source.id);
      }
      const deferred = article.relationships
        .filter(link => link.target.kind === "article" && !releaseIds.has(link.target.id))
        .map(link => link.target.id);
      expect(deferred.sort()).toEqual([...entry.deferArticleLinks].sort());
    }
    expect([...newSources].sort()).toEqual([...manifest.addSourceIds].sort());

    // In-memory rehearsal only. The committed sidecars and content inventory retain their actual statuses.
    const simulated = inputs.map(input => {
      const entry = selected.get(input.id);
      if (!entry) return input;
      return {
        ...input, status: "published" as const,
        relationships: input.relationships.filter(link => !entry.deferArticleLinks.includes(link.target.id)),
      };
    });
    const projected = projectDeliveryCatalog(buildCatalog(simulated, [...sources.values()], base.catalog.knowledge, base.catalog.cases), mode);
    expect(publicArticles(projected)).toHaveLength(13);
    expect(readableArticles(projected)).toHaveLength(18);
    for (const article of projected.articles.filter(item => selected.has(item.id))) {
      expect(resolveRelationships(article, projected).every(link => link.href)).toBe(true);
    }
    expect(projected.articles.filter(item => !releaseIds.has(item.id))).toEqual([]);
  });
});
