import Link from "next/link";
import { ButtonLink } from "@/components/ui";

export function AppHeader({ actions }: { actions?: React.ReactNode }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/claims" className="text-lg font-semibold text-brand-900">
          Claims Billing Console
        </Link>
        <nav className="flex items-center gap-1" aria-label="Main">
          <ButtonLink href="/claims" variant="ghost" size="sm">
            Claims
          </ButtonLink>
          <ButtonLink href="/denials" variant="ghost" size="sm">
            Denial reasons
          </ButtonLink>
          {actions}
        </nav>
      </div>
    </header>
  );
}
