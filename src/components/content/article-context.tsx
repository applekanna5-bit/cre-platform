"use client";

import { useEffect, useRef } from "react";
import type { ArticleHeading } from "@/content/contracts";
import styles from "./article.module.css";

export function ArticleContext({ headings }: { headings: readonly ArticleHeading[] }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const details = disclosure.current;
    const article = details?.closest("article");
    if (!details || !article) return;
    let wide: boolean | undefined;
    const observer = new ResizeObserver(() => {
      const nextWide = getComputedStyle(details).getPropertyValue("--outline-wide").trim() === "1";
      if (nextWide !== wide) {
        wide = nextWide;
        if (!details.contains(document.activeElement)) details.open = wide;
      }
    });
    observer.observe(article);
    return () => observer.disconnect();
  }, [headings.length]);

  if (!headings.length) return null;
  return <details ref={disclosure} className={styles.context}>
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
