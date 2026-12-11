import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { lifecycleReadingAnchor, recommendedReading, specializations, type LifecycleStage } from "@/config/learning";
import type { PublicArticle } from "@/content/publication";
import { ArticleList } from "./article-list";
import { LearningFigure, LearningFlow } from "./learning-visuals";
import styles from "./learning-visuals.module.css";

const servicingPath = specializations.find(topic => topic.id === "servicing");

function readingGroups(topic: string, articles: readonly PublicArticle[]) {
  const split = (title: string, related: string, test: (article: PublicArticle) => boolean) => [
    { title, articles: articles.filter(test) },
    { title: related, articles: articles.filter(article => !test(article)) },
  ];
  if (topic === "property-types") return split("Property guides", "Related underwriting", article => article.domain === "property-types");
  if (topic === "financing-markets") return split("Foundations", "Financing practice and capital markets", article => article.difficulty === "foundational");
  return [{ title: topic === "servicing" ? "Reading sequence" : "Available reading", articles }];
}

type Topic = { id: string; title: string; description: string; articles: readonly string[] };
type Topics = { title: string; description: string } & (
  { sequential: true; topics: readonly LifecycleStage[] } |
  { sequential?: false; topics: readonly Topic[] }
);

function StageReading({ stage, next }: { stage: LifecycleStage; next?: Topic }) {
  const readingAnchor = lifecycleReadingAnchor(stage.id);
  return <>
    <h3 id={readingAnchor} tabIndex={-1} className="mb-2 mt-4 text-base font-semibold text-accent">Recommended reading</h3>
    <ArticleList articles={recommendedReading(stage.recommended)} labelId={readingAnchor} nested ordered numbered firstLabel="Start here" />
    <p className="mt-4 max-w-[68ch] text-muted">{stage.handoff}</p>
    {next ? <a href={`#${next.id}`} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Next stage: {next.title}</a>
      : <Link href="/library" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Browse the research Library</Link>}
    {stage.further && <details className="mt-2 border-t border-border">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-accent">Explore further <span className="font-normal text-muted">· {stage.further.label}</span></summary>
      <div className="pb-4">
        <h3 id={`${stage.id}-reading-related`} className="sr-only">{stage.further.label}</h3>
        <ArticleList articles={recommendedReading(stage.further.articles)} labelId={`${stage.id}-reading-related`} nested />
        {stage.id === "closing" && <Link className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4" href="/specializations#financing-markets">Explore Financing &amp; Markets</Link>}
      </div>
    </details>}
  </>;
}
export function LearningTopics({ title, description, topics, sequential = false }: Topics) {
  return <Container className="py-7 sm:py-10">
    <header className="rounded-panel bg-accent p-6 text-on-accent sm:p-8">
      <h1 className="font-editorial text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-[66ch] text-analytical-muted">{description}</p>
    </header>
    {sequential && <p className="mt-2 max-w-[68ch] text-muted"><a href="#fundamentals" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Start at Stage 1</a>. Follow the recommended guides in order. Open Explore further for specialized topics.</p>}
    {sequential ? <nav aria-label={title}>
      <LearningFigure id="lifecycle-sequence" title="The seven-stage journey">
        <LearningFlow className={styles.lifecycle}>
          {topics.map((topic, index) => <li key={topic.id}>
            <a href={`#${topic.id}`} className={styles.stageLink}><span className={styles.stageNumber}><span className="sr-only">Stage </span>{index + 1}</span><span>{topic.title}</span></a>
          </li>)}
        </LearningFlow>
      </LearningFigure>
    </nav> : <nav aria-label={title} className="my-3">
      <ul className="flex flex-wrap gap-x-5">
        {topics.map(topic => <li key={topic.id}><a className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-accent underline-offset-4 hover:underline" href={`#${topic.id}`}>{topic.title}</a></li>)}
      </ul>
    </nav>}
    <div className="grid gap-5">
      {topics.map((topic, index) => {
        const servicing = topic.id === "servicing";
        const articles = recommendedReading(servicing && servicingPath ? servicingPath.articles : topic.articles);
        const groups = sequential ? [] : readingGroups(topic.id, articles);
        return <section key={topic.id} aria-labelledby={topic.id} className="border-t border-border pt-4">
          {sequential && <p className="text-xs font-semibold uppercase text-copper-text">Stage {String(index + 1).padStart(2, "0")}</p>}
          <h2 id={topic.id} tabIndex={-1} className="font-editorial text-3xl text-accent target:underline target:decoration-copper target:underline-offset-4 focus-visible:outline-offset-1 focus-visible:outline-1">{topic.title}</h2>
          <p className="mt-1 max-w-[68ch] text-muted">{topic.description}</p>
          {"recommended" in topic && <StageReading stage={topic} next={topics[index + 1]} />}
          {groups.filter(group => group.articles.length).map((group, groupIndex) => {
            const id = `${topic.id}-reading${groupIndex ? "-related" : ""}`;
            return <div key={group.title} className="mt-3">
              <h3 id={id} className="mb-2 text-sm font-semibold text-accent">{group.title}</h3>
              <ArticleList articles={group.articles} labelId={id} nested ordered={servicing && groupIndex === 0} firstLabel={servicing && groupIndex === 0 ? "Start here" : undefined} />
            </div>;
          })}

          {!sequential && servicing && <div className="mt-4">
            <h3 className="text-sm font-semibold text-accent">Related reading</h3>
            <ul className="flex flex-wrap gap-x-5">
              {recommendedReading(["WP04C-04", "platform-loan-sales", "platform-cmbs"]).map(article =>
                <li key={article.id}><Link className="inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4" href={article.href}>{article.title}</Link></li>
              )}
            </ul>
          </div>}
        </section>;
      })}
    </div>
  </Container>;
}
