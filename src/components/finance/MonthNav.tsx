import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function NavBtn({ to, label, children }: { to?: string; label: string; children: ReactNode }) {
  const cls = "flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]";
  if (!to) return <span className={cn(cls, "opacity-30")}>{children}</span>;
  return (
    <Link to={to} title={label} className={cls}>
      {children}
    </Link>
  );
}

/** Previous / next month buttons. */
export function MonthNav({ base, prev, next }: { base: string; prev?: string; next?: string }) {
  return (
    <div className="flex gap-1">
      <NavBtn to={prev && `${base}/${prev}`} label="Mês anterior">
        <ChevronLeft size={18} />
      </NavBtn>
      <NavBtn to={next && `${base}/${next}`} label="Mês seguinte">
        <ChevronRight size={18} />
      </NavBtn>
    </div>
  );
}
