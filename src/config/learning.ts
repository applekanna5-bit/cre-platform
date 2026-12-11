import { catalog } from "@/content/.generated";
import { readableArticles } from "@/content/publication";


export const beginnerArticleId = "phase2a-gpr-egi";

const propertyTypeReading = [
  "WP04B-01", "WP04B-02", "WP04B-03", "platform-student-senior", "platform-commercial-leases", "platform-hospitality",
] as const;

const servicingReading = ["platform-servicing-roles", "platform-servicing-operations", "platform-assumptions", "platform-workouts"] as const;

export type LifecycleStage = {
  id: string;
  title: string;
  description: string;
  /** Principal topic membership for discovery and article context. */
  articles: readonly string[];
  recommended: readonly string[];
  further?: { label: string; articles: readonly string[] };
  handoff: string;
};

export const lifecycle = [
  {
    id: "fundamentals",
    articles: ["WP04A-01", "WP04A-02", "WP04A-03", ...propertyTypeReading],
    title: "CRE Fundamentals and Property Types",
    description: "Identify the property, who owns and finances it, and how it earns income.",
    recommended: ["WP04A-01", "WP04A-02", "WP04A-03"],
    further: { label: "Property-type guides", articles: propertyTypeReading },
    handoff: "Use the property, participants, and loan milestones you just identified to screen an actual financing request.",
  },
  {
    id: "origination",
    articles: ["WP04A-04", "WP04A-05", "platform-lenders", "platform-transition-loans"],
    title: "Loan Request and Preliminary Screening",
    description: "Clarify what the borrower needs, which lenders might fit, and what evidence is missing.",
    recommended: ["WP04A-04", "WP04A-05"],
    further: { label: "Lender channels and specialized transactions", articles: ["platform-lenders", "platform-transition-loans"] },
    handoff: "Use the screening questions to decide what to verify in the rent roll and operating statements.",
  },
  {
    id: "financial-analysis",
    articles: [beginnerArticleId, "CRE-006", "CRE-007", "CRE-008", "CRE-011", "platform-expenses", "platform-reserves"],
    title: "Rent Roll, T-12 and Financial Analysis",
    description: "Compare the lease schedule with the trailing 12 months of operations to see what supports the property’s income.",
    recommended: [beginnerArticleId, "CRE-006", "CRE-007", "CRE-011"],
    further: { label: "Contract and market rent comparisons", articles: ["CRE-008"] },
    handoff: "Carry the supportable revenue forward to underwrite NOI and assess how much debt the property can support.",
  },
  {
    id: "loan-sizing",
    articles: ["CRE-015", "CRE-018", "CRE-025", "platform-sizing"],
    title: "Underwriting, NOI and Loan Sizing",
    description: "Estimate net operating income (NOI), assess value, and test how much debt the property can support.",
    recommended: ["CRE-015", "platform-expenses", "platform-reserves", "CRE-018", "CRE-025", "platform-sizing"],
    further: { label: "Lender channels and transitional financing", articles: ["platform-lenders", "platform-transition-loans"] },
    handoff: "Bring the proposed proceeds, cash-flow assumptions, and binding constraint into credit review.",
  },
  {
    id: "credit-review",
    articles: ["WP04C-01", "WP04C-02", "WP04C-03"],
    title: "Credit Review, Third-Party Reports and Approval",
    description: "Assess what the reports and borrower evidence say about risk, and decide which conditions are needed.",
    recommended: ["WP04C-01", "WP04C-02", "WP04C-03"],
    further: { label: "Property-specific due diligence", articles: ["WP04B-02", "WP04B-03"] },
    handoff: "Carry the approved terms, diligence findings, and outstanding conditions into closing.",
  },
  {
    id: "closing",
    articles: ["WP04C-04", "WP04C-05", "platform-loan-sales", "platform-cmbs"],
    title: "Closing and Funding",
    description: "Confirm which conditions are met, how funds are released, and what servicing needs at handoff.",
    recommended: ["WP04C-04", "WP04C-05"],
    further: { label: "Loan sales and capital markets", articles: ["platform-loan-sales", "platform-cmbs"] },
    handoff: "Use the boarded loan records, documents, and contacts to identify who handles requests and monitors performance.",
  },
  {
    id: "servicing",
    articles: servicingReading,
    title: "Loan Servicing, Asset Management and Special Servicing",
    description: "Follow payments and property performance, and see who acts when a loan needs attention.",
    recommended: [servicingReading[0], servicingReading[1], servicingReading[3]],
    further: { label: "Assumptions, transfers, and capital markets background", articles: [servicingReading[2], "WP04C-04", "platform-loan-sales", "platform-cmbs"] },
    handoff: "You’ve followed the loan from request through servicing and resolution. Use the Library to revisit a topic or explore a specialized guide.",
  },
] satisfies readonly LifecycleStage[];

export const lifecycleReading = lifecycle.flatMap(stage => stage.recommended);

export function lifecycleGuidePosition(articleId: string) {
  const stageIndex = lifecycle.findIndex(stage => stage.recommended.some(id => id === articleId));
  if (stageIndex < 0) return undefined;
  const stage = lifecycle[stageIndex];
  const guideIndex = stage.recommended.findIndex(id => id === articleId);
  return { stage, stageNumber: stageIndex + 1, guideNumber: guideIndex + 1, guideCount: stage.recommended.length };
}

export function lifecycleReadingAnchor(stageId: string) {
  return `${stageId}-reading`;
}

export function nextLifecycleGuide(articleId: string) {
  const index = lifecycleReading.indexOf(articleId);
  const nextId = lifecycleReading[index + 1];
  return index >= 0 && nextId ? readableById.get(nextId) : undefined;
}
export const specializations = [
  { id: "underwriting", title: "Underwriting", description: "Turn property records into an income, value, and credit assessment.", articles: [...lifecycle[2].articles, ...lifecycle[3].articles, ...lifecycle[4].articles, "WP04A-01", "WP04A-05"], planned: "Agency underwriting comparisons." },
  { id: "property-types", title: "Property Types", description: "Understand how the asset’s leases and operations shape the analysis.", articles: [...propertyTypeReading, "CRE-007", "CRE-008"], planned: "Advanced cases on care costs, office re-leasing and specialized industrial use." },
  { id: "financing-markets", title: "Financing & Markets", description: "Compare loan purposes and follow what can happen to a loan after it is funded.", articles: ["WP04A-02", "WP04A-03", "WP04A-04", "CRE-025", "WP04C-04", "platform-lenders", "platform-transition-loans", "platform-loan-sales", "platform-cmbs"], planned: "Agency acquisition comparisons and a deeper CMBS agreement exercise." },
  { id: "servicing", title: "Servicing", description: "Follow the loan after closing, from payment administration and borrower requests to resolution.", articles: ["WP04C-05", ...servicingReading], planned: "Advanced consent, cash-management and resolution cases." },
] as const;

const readableById = new Map(readableArticles({
  articles: catalog.articles,
}).map(article => [article.id, article]));

export function recommendedReading(ids: readonly string[]) {
  return ids.flatMap(id => {
    const article = readableById.get(id);
    return article ? [article] : [];
  });
}
