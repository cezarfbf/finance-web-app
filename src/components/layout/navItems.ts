import {
  LayoutDashboard,
  PieChart,
  Receipt,
  Briefcase,
  Wallet,
  CalendarDays,
  CalendarClock,
  Database,
} from "lucide-react";
import { STATIC_MODE } from "@/lib/appMode";

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  /** Exact match for NavLink highlighting. */
  end?: boolean;
}

const personal: NavItem[] = [
  { to: "/pessoal", label: "Resumo", icon: Wallet, end: true },
  { to: "/pessoal/mes", label: "Mês", icon: CalendarDays },
  { to: "/pessoal/agenda", label: "Agenda", icon: CalendarClock },
  { to: "/pessoal/dados", label: "Dados", icon: Database },
];

const full: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pessoal", label: "Pessoal", icon: Wallet },
  { to: "/holdings", label: "Holdings", icon: PieChart },
  { to: "/transactions", label: "Transactions", icon: Receipt },
  { to: "/business", label: "Business", icon: Briefcase },
];

/** Sidebar (desktop) items. */
export const navItems: NavItem[] = STATIC_MODE ? personal : full;

/** Bottom bar (mobile) items: at most 5. */
export const mobileNavItems: NavItem[] = STATIC_MODE
  ? personal
  : [full[0], full[1], personal[1], full[3], full[4]];
