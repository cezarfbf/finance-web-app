import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { mobileNavItemsFor } from "./navItems";
import { useContexto } from "@/finance/contexto";

/** Mobile navigation (replaces the sidebar below the md breakpoint). */
export function BottomNav() {
  const mobileNavItems = mobileNavItemsFor(useContexto());
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--color-border)] bg-[var(--color-surface)] md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {mobileNavItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] text-[var(--color-text-muted)]",
              isActive && "text-[var(--color-accent)]",
            )
          }
        >
          <Icon size={20} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
