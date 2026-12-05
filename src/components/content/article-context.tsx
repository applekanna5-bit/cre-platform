import type { ArticleHeading } from "@/content/contracts";
import styles from "./article.module.css";

export function ArticleContext({ headings }: { headings: readonly ArticleHeading[] }) {
  if (!headings.length) return null;
  return <details className={styles.context}>
    <summary>On this page</summary>
    <nav aria-label="On this page">
      <ol className={styles.outline}>
        {headings.map(heading => <li key={heading.id} className={heading.depth > 2 ? styles.outlineNested : undefined}>
          <a href={`#${heading.id}`}>{heading.label}</a>
        </li>)}
      </ol>
    </nav>
  </details>;
}
