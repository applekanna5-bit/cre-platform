import type { ReactNode } from "react";
import styles from "./learning-visuals.module.css";

export function LearningFigure({ title, children, id }: {
  title: string;
  children: ReactNode;
  id: string;
}) {
  return <figure className={styles.figure} aria-labelledby={id}>
    <figcaption id={id} className={styles.caption}>{title}</figcaption>
    {children}
  </figure>;
}

export function LearningFlow({ children, className }: { children: ReactNode; className?: string }) {
  return <ol role="list" className={`${styles.flow} ${className ?? ""}`}>{children}</ol>;
}

const proceedsFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function ProceedsComparison({ ceilings }: {
  ceilings: readonly { label: string; basis: string; amount: number }[];
}) {
  const largest = Math.max(...ceilings.map(ceiling => ceiling.amount));
  const smallest = Math.min(...ceilings.map(ceiling => ceiling.amount));
  return <dl className={styles.comparison}>
    {ceilings.map(({ label, basis, amount }) => <div key={label} className={styles.ceiling}>
      <dt><strong>{label}</strong><span className={styles.basis}>{basis}</span></dt>
      <dd>
        <span className={styles.track} aria-hidden="true">
          <span className={styles.bar} data-binding={amount === smallest} style={{ width: `${amount / largest * 100}%` }} />
        </span>
        <span className={styles.amount}>{proceedsFormat.format(amount / 1_000_000)} million</span>
        {amount === smallest && <strong className={styles.binding}>Binding constraint</strong>}
      </dd>
    </div>)}
  </dl>;
}