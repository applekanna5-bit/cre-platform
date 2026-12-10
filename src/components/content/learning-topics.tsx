import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { recommendedReading } from "@/config/learning";
import { ArticleList } from "./article-list";

export function LearningTopics({ title, description, topics, sequential = false }: {
  title: string;
  description: string;
  topics: readonly { id: string; title: string; description: string; articles: readonly string[]; planned: string }[];
  sequential?: boolean;
}) {
  return <Container className="py-7 sm:py-10">
    <header className="rounded-panel bg-accent p-6 text-on-accent sm:p-8">
      <h1 className="font-editorial text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 max-w-[66ch] text-analytical-muted">{description}</p>
    </header>
    <nav aria-label={title} className="my-4">
      <ul className="flex flex-wrap gap-x-5">
        {topics.map((topic, index) => <li key={topic.id}><a className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline-offset-4 hover:underline" href={`#${topic.id}`}>{sequential && <span className="mr-2 text-copper-text">{String(index + 1).padStart(2, "0")}</span>}{topic.title}</a></li>)}
      </ul>
    </nav>
    <div className="grid gap-7">
      {topics.map((topic, index) => {
        const articles = recommendedReading(topic.articles);
        return <section key={topic.id} aria-labelledby={topic.id} className="border-t border-border pt-5">
          {sequential && <p className="text-xs font-semibold uppercase text-copper-text">Stage {String(index + 1).padStart(2, "0")}</p>}
          <h2 id={topic.id} tabIndex={-1} className="font-editorial text-3xl text-accent">{topic.title}</h2>
          <p className="mt-1 mb-4 max-w-[68ch] text-muted">{topic.description}</p>
          {articles.length ? <>
            <p id={`${topic.id}-reading`} className="mb-2 text-sm font-semibold text-muted">{articles.some(article => article.communityReview) ? "Available reading" : "Published reading"}</p>
            <ArticleList articles={articles} labelId={`${topic.id}-reading`} />
          </> : <p className="text-sm text-muted">Start with loan boarding in <Link className="font-semibold text-accent underline underline-offset-4" href="/specializations#servicing">the Servicing pathway</Link>.</p>}
          {sequential && topic.id === "closing" && <Link className="mt-3 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4" href="/specializations#financing-markets">Explore Financing &amp; Markets</Link>}
        </section>;
      })}
    </div>
  </Container>;
}
