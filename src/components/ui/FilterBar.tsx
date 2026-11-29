import Link from "next/link";
import { cn } from "./cn";

export type FilterOption = { label: string; value: string; count?: number };

/**
 * Link-based filter bar: each option is a plain link that updates a query
 * param, so filtering works with server rendering and without client JS.
 */
export function FilterBar({
  label,
  options,
  active,
  hrefFor,
}: {
  label: string;
  options: FilterOption[];
  active: string;
  hrefFor: (value: string) => string;
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-medium text-slate-600">{label}:</span>
      {options.map((opt) => {
        const isActive = opt.value === active;
        return (
          <Link
            key={opt.value}
            href={hrefFor(opt.value)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-sm transition-colors",
              isActive
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100",
            )}
          >
            {opt.label}
            {opt.count !== undefined && (
              <span className={cn("ml-1.5 tabular-nums", isActive ? "text-brand-100" : "text-slate-500")}>
                {opt.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
