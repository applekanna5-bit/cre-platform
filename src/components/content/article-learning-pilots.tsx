import type { ComponentProps } from "react";
import { illustrativePaymentConstants, sizingCeilings } from "@/learning/loan-sizing-example";
import { LearningFigure, LearningFlow, ProceedsComparison } from "./learning-visuals";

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
      <li><strong>Request and arrange financing</strong>
        <p className="mt-1">The sponsor leads the investment and the borrower owes the debt. A broker or mortgage banker may help arrange financing.</p>
      </li>
      <li><strong>Underwrite and close</strong>
        <p className="mt-1">The originating lender makes the loan. Underwriters assess the risk and third-party specialists supply evidence. An authorized approver makes the credit decision, with purchaser involvement where required.</p>
      </li>
      <li><strong>Fund or transfer ownership</strong>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>A lender may hold the loan in its portfolio. An investor may buy it in a whole-loan sale, or a trust may hold it in a securitization.</li>
          <li>In eligible multifamily executions, the borrower works through an originating lender. Fannie Mae or Freddie Mac may acquire the loan through its lender channel. FHA mortgage insurance is a separate channel.</li>
        </ul>
      </li>
      <li><strong>Administer the loan and handle requests</strong>
        <p className="mt-1">A lender may service the loan or assign duties under an agreement. In a securitization, the master servicer may delegate tasks to a primary servicer or subservicer. If transfer triggers are met, a special servicer handles specified duties under the applicable agreement.</p>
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