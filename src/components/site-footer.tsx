import Link from "next/link";
import { catalog } from "@/content/.generated";
import { publicArticles } from "@/content/publication";
import { Container } from "@/components/ui/primitives";
import { footerNavigation } from "@/config/navigation";

export function SiteFooter() {
  const articleCount = publicArticles(catalog).length;
  return <footer className="mt-auto border-t border-border bg-elevated py-5">
    <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
      <div>
        <Link href="/" className="font-editorial text-xl font-semibold text-accent">The CRE Ledger<span className="text-copper" aria-hidden="true">.</span></Link>
        <p className="text-xs text-muted">Independent CRE education. {articleCount} published articles available in the library.</p>
      </div>
      {footerNavigation.filter(group => group.id === "platform").map(group => <nav key={group.id} aria-label="About The CRE Ledger" className="flex flex-wrap gap-x-5 text-sm font-semibold text-muted">
        {group.items.map(item => <Link className="inline-flex min-h-11 items-center hover:text-accent hover:underline" key={item.id} href={item.href}>{item.label}</Link>)}
      </nav>)}
    </Container>
  </footer>;
}
