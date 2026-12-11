import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { recommendedReading, specializations } from "@/config/learning";
import type { PublicArticle } from "@/content/publication";
import { ArticleList } from "./article-list";
import { LearningFigure, LearningFlow } from "./learning-visuals";
import styles from "./learning-visuals.module.css";

const servicingPath = specializations.find(topic => topic.id === "servicing");

function readingGroups(topic: string, articles: readonly PublicArticle[], sequential: boolean) {
  const split = (title: string, related: string, test: (article: PublicArticle) => boolean) => [
    { title, articles: articles.filter(test) },
    { title: related, articles: articles.filter(article => !test(article)) },
  ];
  if (!sequential && topic === "property-types") return split("Property guides", "Related underwriting", article => article.domain === "property-types");
  if (!sequential && topic === "financing-markets") return split("Foundations", "Financing practice and capital markets", article => article.difficulty === "foundational");
  if (sequential && topic === "fundamentals") return split("Reading sequence", "Related reading by property type", article => article.domain !== "property-types");
  if (sequential && topic === "closing") return split("Reading sequence", "Related reading in capital markets", article => article.id !== "platform-loan-sales" && article.id !== "platform-cmbs");
  return [{ title: sequential || topic === "servicing" ? "Reading sequence" : "Available reading", articles }];
}

export function LearningTopics({ title, description, topics, sequential = false }: {
  title: string;
  description: string;
  topics: readonly { id: string; title: string; description: string; articles: readonly string[] }[];
  sequential?: boolean;
}) {
  return <Container className="py-7 sm:py-10">
    <header className="rounded-panel bg-accent p-6 text-on-accent sm:p-8">
      <h1 className="font-editorial text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-[66ch] text-analytical-muted">{description}</p>
    </header>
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
        const groups = readingGroups(topic.id, articles, sequential);
        return <section key={topic.id} aria-labelledby={topic.id} className="border-t border-border pt-4">
          {sequential && <p className="text-xs font-semibold uppercase text-copper-text">Stage {String(index + 1).padStart(2, "0")}</p>}
          <h2 id={topic.id} tabIndex={-1} className="font-editorial text-3xl text-accent target:underline target:decoration-copper target:underline-offset-4 focus-visible:outline-offset-1 focus-visible:outline-1">{topic.title}</h2>
          <p className="mt-1 max-w-[68ch] text-muted">{topic.description}</p>
          {groups.filter(group => group.articles.length).map((group, groupIndex) => {
            const id = `${topic.id}-reading${groupIndex ? "-related" : ""}`;
            return <div key={group.title} className="mt-3">
              <h3 id={id} className="mb-2 text-sm font-semibold text-accent">{group.title}</h3>
              <ArticleList articles={group.articles} labelId={id} nested ordered={(sequential || servicing) && groupIndex === 0} firstLabel={(sequential || servicing) && groupIndex === 0 ? "Start here" : undefined} />
            </div>;
          })}

          {servicing && <div className="mt-4">
            <h3 className="text-sm font-semibold text-accent">Related reading</h3>
            <ul className="flex flex-wrap gap-x-5">
              {recommendedReading(["WP04C-04", "platform-loan-sales", "platform-cmbs"]).map(article =>
                <li key={article.id}><Link className="inline-flex min-h-11 items-center text-sm text-accent underline underline-offset-4" href={article.href}>{article.title}</Link></li>
              )}
            </ul>
          </div>}
          {sequential && topic.id === "closing" && <Link className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4" href="/specializations#financing-markets">Explore Financing &amp; Markets</Link>}
        </section>;
      })}
    </div>
  </Container>;
}
