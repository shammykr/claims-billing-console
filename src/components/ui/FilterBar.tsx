import Link from "next/link";
import { cn } from "./cn";

export type FilterOption = { label: string; value: string; count?: number };

type Props = {
  label: string;
  options: FilterOption[];
  active: string;
} & (
  | {
      /** Link mode: each option updates a query param, works with SSR and no client JS. */
      hrefFor: (value: string) => string;
      onSelect?: never;
    }
  | {
      /** Button mode: for use inside client components with local state. */
      onSelect: (value: string) => void;
      hrefFor?: never;
    }
);

export function FilterBar({ label, options, active, hrefFor, onSelect }: Props) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-sm font-medium text-slate-600">{label}:</span>
      {options.map((opt) => {
        const isActive = opt.value === active;
        const className = cn(
          "rounded-full border px-3 py-1 text-sm transition-colors",
          isActive
            ? "border-brand-600 bg-brand-600 text-white"
            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100",
        );
        const content = (
          <>
            {opt.label}
            {opt.count !== undefined && (
              <span className={cn("ml-1.5 tabular-nums", isActive ? "text-brand-100" : "text-slate-500")}>
                {opt.count}
              </span>
            )}
          </>
        );
        return onSelect ? (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            className={className}
            onClick={() => onSelect(opt.value)}
          >
            {content}
          </button>
        ) : (
          <Link key={opt.value} href={hrefFor(opt.value)} aria-current={isActive ? "page" : undefined} className={className}>
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
