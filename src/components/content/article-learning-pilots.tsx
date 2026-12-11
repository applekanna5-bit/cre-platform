import type { ComponentProps } from "react";
import { illustrativePaymentConstants, sizingCeilings } from "@/learning/loan-sizing-example";
import { LearningFigure, LearningFlow, ProceedsComparison } from "./learning-visuals";
import styles from "./learning-visuals.module.css";

const [baseConstant, lowerConstant] = illustrativePaymentConstants;
const baseCeilings = sizingCeilings(baseConstant);
const [lowerCoverage, lowerLeverage] = sizingCeilings(lowerConstant);
const millions = (amount: number) => `$${(amount / 1_000_000).toFixed(2)} million`;
const bases = {
  DSCR: "$440,000 annual NCF ÷ 1.25 ÷ 7.8%",
  LTV: "$6.5 million as-is value × 70%",
  "Debt yield": "$465,000 pre-reserve NOI ÷ 9%",
};

function LoanSizingVisual() {
  return <LearningFigure id="sizing-comparison" title="Which sizing test sets the ceiling?">
    <ProceedsComparison ceilings={baseCeilings.map(({ test, amount }) => ({ label: test, basis: bases[test], amount }))} />
    <p className="mt-4 border-t border-border pt-3 text-muted">If only the mortgage constant falls to 7.2%, DSCR supports about {millions(lowerCoverage.amount)} and LTV binds at {millions(lowerLeverage.amount)}. The debt-yield ceiling stays the same.</p>
    <p className="mt-2 text-sm text-muted">Illustrative principal ceilings before practical rounding and other underwriting limits.</p>
  </LearningFigure>;
}

function LendingEcosystemVisual() {
  return <LearningFigure id="lending-roles" title="Who does what over the life of a loan?">
    <LearningFlow>
      <li className={styles.flowNode}>
        <strong>Borrower and sponsor</strong>
        <p>The borrower owes the debt. The sponsor leads the investment.</p>
      </li>
      <li className={styles.routeLabel}>
        The borrower may go directly to a lender or work through a broker or mortgage banker.
      </li>
      <li className={styles.flowNode}>
        <strong>Originating lender</strong>
        <ol className={styles.creditSteps} role="list">
          <li>Underwriting</li><li>Credit approval</li><li>Closing</li>
        </ol>
        <p>Third-party specialists supply evidence. A purchaser may participate in approval when required.</p>
      </li>
      <li className={styles.ownership}>
        <strong className={styles.routeLabel}>Ownership paths depend on the execution</strong>
        <ul className={styles.branches} role="list">
          <li className={styles.flowNode}><strong>Portfolio retention</strong><p>The lender keeps the loan.</p></li>
          <li className={styles.flowNode}><strong>Sale or securitization</strong><p>Where permitted, an investor may buy the loan or a securitization trust may hold it.</p></li>
          <li className={styles.flowNode}><strong>Eligible agency purchase</strong><p>Fannie Mae or Freddie Mac may acquire a multifamily loan through its lender channel.</p></li>
        </ul>
        <p className="mt-3 text-sm text-muted">FHA mortgage insurance is a separate channel.</p>
      </li>
      <li className={styles.flowNode}>
        <strong>Loan servicing</strong>
        <p>The lender may service the loan or assign duties. In a securitization, a master servicer may delegate specified work.</p>
        <div className={styles.resolution}>
          <strong>If special-servicing transfer triggers are met</strong>
          <p>A special servicer handles assigned duties and evaluates resolution under the governing agreement.</p>
        </div>
      </li>
    </LearningFlow>
  </LearningFigure>;
}

export function pilotSectionHeading(articleId: string) {
  const pilot = articleId === "platform-sizing"
    ? { before: "section-test-the-repayment-story", Visual: LoanSizingVisual }
    : articleId === "WP04A-02"
      ? { before: "section-who-shapes-the-original-credit-decision", Visual: LendingEcosystemVisual }
      : undefined;

  if (pilot) {
    const { before, Visual } = pilot;
    return function PilotSectionHeading(props: ComponentProps<"h2">) {
      return <>
        {props.id === before && <Visual />}
        <h2 {...props} />
      </>;
    };
  }
}