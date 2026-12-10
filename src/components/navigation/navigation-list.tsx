import type { NavigationItem } from "@/config/navigation";

export function NavigationList({
  items,
  horizontal = false,
  current,
}: {
  items: readonly NavigationItem[];
  horizontal?: boolean;
  current?: { id: string; type: "page" | "location" };
}) {
  return (
    <ul className={horizontal ? "flex min-h-12 flex-wrap items-center gap-x-5 sm:gap-x-7" : "flex flex-wrap gap-x-5"}>
      {items.map((item) => (
        <li key={item.id}>
          {item.kind === "link" ? (
            <a href={item.href} aria-current={current?.id === item.id ? current.type : undefined} className={`flex min-h-11 items-center border-b-2 border-transparent text-sm font-semibold underline-offset-4 hover:text-accent hover:underline ${current?.id === item.id ? "border-b-copper text-accent" : "text-muted"}`}>
              {item.label}
            </a>
          ) : (
            <span className="flex min-h-11 flex-wrap items-center gap-x-3 text-sm text-muted">
              {item.label}<span className="text-xs">Coming soon</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
