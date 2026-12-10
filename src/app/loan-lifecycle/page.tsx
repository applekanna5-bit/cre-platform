import { LearningTopics } from "@/components/content/learning-topics";
import { lifecycle } from "@/config/learning";
import { pageMetadata } from "@/seo/metadata";

export const metadata = pageMetadata("loan-lifecycle");

export default function LoanLifecyclePage() {
  return <LearningTopics title="CRE Loan Lifecycle" description="Follow the decisions in a commercial real estate loan, from the first request through servicing and resolution. A refinance, bridge loan, or transfer can bring different questions into the process." topics={lifecycle} sequential />;
}
