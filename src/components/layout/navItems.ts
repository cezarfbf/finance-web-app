import {
  LayoutDashboard,
  PieChart,
  Receipt,
  Briefcase,
  Wallet,
  CalendarDays,
  CalendarClock,
  Database,
  Building2,
} from "lucide-react";
import { STATIC_MODE } from "@/lib/appMode";
import type { Contexto } from "@/finance/FinanceDataContext";

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  /** Exact match for NavLink highlighting. */
  end?: boolean;
}

/** Same four sections in both contexts — one consistent navigation. */
function finance(c: Contexto): NavItem[] {
  return [
    { to: `/${c}`, label: "Resumo", icon: c === "pessoal" ? Wallet : Building2, end: true },
    { to: `/${c}/mes`, label: "Mês", icon: CalendarDays },
    { to: `/${c}/agenda`, label: "Agenda", icon: CalendarClock },
    { to: `/${c}/dados`, label: "Dados", icon: Database },
  ];
}

const full: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pessoal", label: "Pessoal", icon: Wallet },
  { to: "/empresa", label: "Empresa", icon: Building2 },
  { to: "/holdings", label: "Holdings", icon: PieChart },
  { to: "/transactions", label: "Transactions", icon: Receipt },
  { to: "/business", label: "Business", icon: Briefcase },
];

/** Sidebar (desktop) items. */
export const navItemsFor = (c: Contexto): NavItem[] => (STATIC_MODE ? finance(c) : full);

/** Bottom bar (mobile) items: at most 5. */
export const mobileNavItemsFor = (c: Contexto): NavItem[] =>
  STATIC_MODE ? finance(c) : [full[0], full[1], full[2], full[4], full[5]];
