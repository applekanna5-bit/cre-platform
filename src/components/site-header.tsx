import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { PrimaryNavigation } from "@/components/navigation/primary-navigation";
import { SearchForm } from "@/components/search/search-form";
import styles from "./site-header.module.css";

export function SiteHeader() {
  return <header className={styles.header}>
    <Container className={styles.bar}>
      <Link id="site-brand" href="/" aria-label="The CRE Ledger home" className={styles.brand}>
        <span className={styles.mark} aria-hidden="true">C</span>
        <span>
          <span className={styles.name}>The CRE Ledger<span aria-hidden="true">.</span></span>
          <span className={styles.descriptor}>Commercial real estate research &amp; education</span>
        </span>
      </Link>
      <div className={styles.desktopSearch}><SearchForm id="header-query" label="Site-wide research search" compact /></div>
      <Link href="/search" className={styles.mobileSearch}>Search</Link>
    </Container>
    <div className={styles.navRow}>
      <Container>
        <nav aria-label="Primary"><PrimaryNavigation horizontal /></nav>
      </Container>
    </div>
  </header>;
}
