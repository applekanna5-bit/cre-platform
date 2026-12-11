import Link from "next/link";
import { pageMetadata } from "@/seo/metadata";
import { Container } from "@/components/ui/primitives";
import { lifecycle, lifecycleReadingAnchor, recommendedReading } from "@/config/learning";
import { HomepageUnderwriting } from "@/components/home/homepage-underwriting";
import styles from "./homepage.module.css";

export const metadata = pageMetadata("home");

const stages = [
  ["CRE fundamentals", "Property, ownership, participants and income."],
  ["Origination & screening", "Loan requests and preliminary evaluation."],
  ["Financial analysis", "Rent rolls, T-12s and property cash flow."],
  ["Underwriting & sizing", "Collateral, coverage, leverage and risk."],
  ["Credit review", "Sponsors, diligence, approval and conditions."],
  ["Closing & funding", "Documentation, settlement and loan boarding."],
  ["Servicing & resolution", "Monitoring, transfers, workouts and payoff."],
] as const;

export default function Home() {
  const firstStage = lifecycle[0];
  const fundamentals = recommendedReading(firstStage.recommended.slice(0, 2));
  const featured = recommendedReading(["CRE-007", "CRE-015", "platform-sizing", "platform-loan-sales"]);
  const continuation = recommendedReading(["platform-sizing", "WP04C-01", "WP04C-04"]);

  return <>
    <Container>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroMain}>
          <p className={styles.eyebrow}>The CRE learning library</p>
          <h1 id="home-title">Understand a CRE loan, from request to resolution.</h1>
          <p className={styles.heroIntro}>Clear explanations, financial calculations and worked examples across underwriting, financing, capital markets and servicing.</p>
          <div className={styles.actions}>
            <a className={styles.primary} href={`/loan-lifecycle#${lifecycleReadingAnchor(firstStage.id)}`}>Start the learning path <span aria-hidden="true">↗</span></a>
            <Link className={styles.secondary} href="/library">Browse guides</Link>
          </div>
        </div>
        <aside id="learn" className={styles.orientation} aria-labelledby="start-reading">
          <p className={styles.eyebrow}>New to commercial real estate?</p>
          <h2 id="start-reading">Start with the fundamentals</h2>
          <p>Learn what makes commercial property different, who finances it and how lenders evaluate its income.</p>
          <ul>
            {fundamentals.map((article, index) => <li key={article.id}><Link className={styles.quickLink} href={article.href}>Guide {index + 1} · {article.title}<span aria-hidden="true">↗</span></Link></li>)}
          </ul>
        </aside>
      </section>

      <section id="lifecycle" className={styles.section} aria-labelledby="lifecycle-title">
        <div className={styles.heading}>
          <div><p className={styles.eyebrow}>A connected learning path</p><h2 id="lifecycle-title">The seven-stage loan lifecycle</h2><p>Select a stage to explore the decisions and documents behind it.</p></div>
          <a href="#guides">Featured reading <span aria-hidden="true">↗</span></a>
        </div>
        <div className={styles.stages}>
          <ol role="list">
            {lifecycle.map((stage, index) => {
              const [title, description] = stages[index];
              const reading = recommendedReading(stage.articles);
              return <li key={stage.id} id={stage.id === "fundamentals" ? "property-types" : stage.id === "loan-sizing" ? "underwriting" : undefined}><Link className={styles.stage} href={`/loan-lifecycle#${stage.id}`}>
                <span className={styles.eyebrow}>Stage {String(index + 1).padStart(2, "0")}</span><span className={styles.arrow} aria-hidden="true">↗</span>
                <h3>{title}</h3><p>{description}</p>
                {reading.some(article => article.communityReview) && <small>Community Review reading available</small>}
                {reading.some(article => !article.communityReview) && <small>Published reading available</small>}
              </Link></li>;
            })}
          </ol>
          <Link id="financing" className={`${styles.stage} ${styles.pathway}`} href="/specializations#financing-markets">
            <span className={styles.eyebrow}>Explore more</span><span className={styles.arrow} aria-hidden="true">↗</span>
            <h3>Financing &amp; markets</h3><p>Agency execution, loan sales and CMBS.</p>
          </Link>
        </div>
      </section>

      <section id="guides" className={styles.section} aria-labelledby="featured-title">
        <div className={styles.heading}>
          <div><p className={styles.eyebrow}>Practical CRE learning</p><h2 id="featured-title">Continue your reading</h2><p>Selected guides from the published and Community Review library.</p></div>
          <Link href="/library">Browse library <span aria-hidden="true">↗</span></Link>
        </div>
        <div className={styles.panels}>
          <div className={styles.panel}>
            <h3>Featured guides</h3><p>Follow a topic from the financial statements through the lending decision.</p>
            <ul>{featured.map(article => <li key={article.id}><Link className={styles.guide} href={article.href}>
              <span><strong>{article.title}</strong><small>{article.description}</small></span>
              {article.communityReview ? <span className={styles.review}>Community Review</span> : <span aria-hidden="true">↗</span>}
            </Link></li>)}</ul>
            <Link id="resources" className={styles.panelLink} href="/library">View complete library <span aria-hidden="true">↗</span></Link>
          </div>
          <aside className={styles.panel} aria-labelledby="example-title">
            <h3 id="example-title">Learn with the numbers</h3><p>Work through the assumptions and calculations that shape an underwriting decision.</p>
            <a href="#underwriting-preview" className={styles.case}><small className={styles.eyebrow}>Illustrative transaction</small><strong>NOI <span aria-hidden="true">→</span> Loan sizing</strong><span>Try the multifamily model to see how cash flow affects indicated value.</span></a>
            <ul>{continuation.map(article => <li key={article.id}><Link className={styles.quickLink} href={article.href}>{article.title}<span aria-hidden="true">↗</span></Link></li>)}</ul>
          </aside>
        </div>
      </section>
      <p className={styles.trust}><Link href="/editorial-standards">Editorial transparency.</Link> Community Review editions are pending independent practitioner approval. Each guide identifies its sources, assumptions and limitations.</p>
    </Container>
    <HomepageUnderwriting />
  </>;
}
