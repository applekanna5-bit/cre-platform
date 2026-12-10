export function SearchForm({ id, label = "Search published research", query = "", compact = false }: { id: string; label?: string; query?: string; compact?: boolean }) {
  return <form action="/search" method="get" role="search" aria-label={label} className={compact ? "w-full min-w-0 sm:max-w-[19rem]" : "mt-4 max-w-md"}>
    <label htmlFor={id} className={compact ? "sr-only" : "mb-2 block text-sm font-semibold text-muted"}>{label}</label>
    <div className="flex min-w-0 gap-2">
      <input id={id} name="q" type="search" defaultValue={query} maxLength={200} placeholder={compact ? "Search articles and topics" : "Try NOI, T-12, or rent roll"} className="min-h-11 min-w-0 flex-1 rounded-control border border-border-strong bg-elevated px-3 text-sm text-foreground" />
      <button type="submit" className="min-h-11 shrink-0 rounded-control bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-analytical-raised">Search</button>
    </div>
  </form>;
}
