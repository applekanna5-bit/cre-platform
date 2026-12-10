import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { recommendedReading } from "@/config/learning";
import type { PublicArticle } from "@/content/publication";
import { ArticleList } from "./article-list";

function readingGroups(topic: string, articles: readonly PublicArticle[], sequential: boolean) {
  const split = (title: string, related: string, test: (article: PublicArticle) => boolean) => [
    { title, articles: articles.filter(test) },
    { title: related, articles: articles.filter(article => !test(article)) },
  ];
  if (!sequential && topic === "property-types") return split("Property guides", "Related underwriting", article => article.domain === "property-types");
  if (!sequential && topic === "financing-markets") return split("Foundations", "Financing practice and capital markets", article => article.difficulty === "foundational");
  if (sequential && topic === "fundamentals") return split("Reading sequence", "Related reading by property type", article => article.domain !== "property-types");
  if (sequential && topic === "closing") return split("Reading sequence", "Related reading in capital markets", article => article.id !== "platform-loan-sales" && article.id !== "platform-cmbs");
  return [{ title: sequential ? "Reading sequence" : "Available reading", articles }];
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
    <nav aria-label={title} className="my-3">
      <ul className="flex flex-wrap gap-x-5">
        {topics.map((topic, index) => <li key={topic.id}><a className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-accent underline-offset-4 hover:underline" href={`#${topic.id}`}>{sequential && <span className="mr-2 text-copper-text">{String(index + 1).padStart(2, "0")}</span>}{topic.title}</a></li>)}
      </ul>
    </nav>
    <div className="grid gap-5">
      {topics.map((topic, index) => {
        const articles = recommendedReading(topic.articles);
        const groups = readingGroups(topic.id, articles, sequential);
        return <section key={topic.id} aria-labelledby={topic.id} className="border-t border-border pt-4">
          {sequential && <p className="text-xs font-semibold uppercase text-copper-text">Stage {String(index + 1).padStart(2, "0")}</p>}
          <h2 id={topic.id} tabIndex={-1} className="font-editorial text-3xl text-accent focus-visible:outline-offset-1 focus-visible:outline-1">{topic.title}</h2>
          <p className="mt-1 max-w-[68ch] text-muted">{topic.description}</p>
          {groups.filter(group => group.articles.length).map((group, groupIndex) => {
            const id = `${topic.id}-reading${groupIndex ? "-related" : ""}`;
            return <div key={group.title} className="mt-3">
              <h3 id={id} className="mb-2 text-sm font-semibold text-accent">{group.title}</h3>
              <ArticleList articles={group.articles} labelId={id} nested ordered={sequential && groupIndex === 0} firstLabel={sequential && groupIndex === 0 ? "Start here" : undefined} />
            </div>;
          })}
          {!articles.length && <p className="mt-2 text-sm text-muted">Start with loan boarding in <Link className="font-semibold text-accent underline underline-offset-4" href="/specializations#servicing">the Servicing pathway</Link>.</p>}
          {sequential && topic.id === "closing" && <Link className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4" href="/specializations#financing-markets">Explore Financing &amp; Markets</Link>}
        </section>;
      })}
    </div>
  </Container>;
}
