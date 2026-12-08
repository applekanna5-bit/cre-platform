import { catalog } from "@/content/.generated";
import { readableArticles } from "@/content/publication";


export const beginnerArticleId = "phase2a-gpr-egi";

const propertyTypeReading = [
  "WP04B-01", "WP04B-02", "WP04B-03", "platform-student-senior", "platform-commercial-leases", "platform-hospitality",
] as const;

const servicingReading = ["platform-servicing-roles", "platform-servicing-operations", "platform-assumptions", "platform-workouts"] as const;

export const lifecycle = [
  { id: "fundamentals", title: "CRE Fundamentals and Property Types", description: "Identify the property, who owns and finances it, and how it earns income.", articles: ["WP04A-01", "WP04A-02", "WP04A-03", ...propertyTypeReading], planned: "Advanced cases on care costs, office re-leasing and specialized industrial use." },
  { id: "origination", title: "Loan Request and Preliminary Screening", description: "Clarify what the borrower needs, which lenders might fit, and what evidence is missing.", articles: ["WP04A-04", "WP04A-05", "platform-lenders", "platform-transition-loans"], planned: "Agency acquisition underwriting and lender-specific quote examples." },
  { id: "financial-analysis", title: "Rent Roll, T-12 and Financial Analysis", description: "Compare the lease schedule with the trailing 12 months of operations to see what supports the property’s income.", articles: ["CRE-006", "CRE-007", "CRE-008", beginnerArticleId, "CRE-011", "platform-expenses", "platform-reserves"], planned: "Agency-specific expense and reserve conventions." },
  { id: "loan-sizing", title: "Underwriting, NOI and Loan Sizing", description: "Estimate net operating income (NOI), assess value, and test how much debt the property can support.", articles: ["CRE-015", "CRE-018", "CRE-025", "platform-sizing"], planned: "Program-specific cash flow and sizing comparisons." },
  { id: "credit-review", title: "Credit Review, Third-Party Reports and Approval", description: "Assess what the reports and borrower evidence say about risk, and decide which conditions are needed.", articles: ["WP04C-01", "WP04C-02", "WP04C-03"], planned: "Product-specific diligence and exception review." },
  { id: "closing", title: "Closing and Funding", description: "Confirm which conditions are met, how funds are released, and what servicing needs at handoff.", articles: ["WP04C-04", "WP04C-05", "platform-loan-sales", "platform-cmbs"], planned: "Product-specific delivery and custody examples." },
  { id: "servicing", title: "Loan Servicing, Asset Management and Special Servicing", description: "Follow payments and property performance, and see who acts when a loan needs attention.", articles: servicingReading, planned: "Advanced cash-management and jurisdiction-specific resolution examples." },
] as const;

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
