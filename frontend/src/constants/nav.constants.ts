import type { LucideIcon } from "lucide-react";
import { LayoutDashboard } from "lucide-react";

export const HEADER_ROUTES: { href: string; label: string; icon: LucideIcon }[] = [];

export type SidebarNavLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  children?: never;
};

export type SidebarNavSection = {
  label: string;
  icon: LucideIcon;
  href?: never;
  children: { href: string; label: string }[];
};

export type SidebarNavItem = SidebarNavLink | SidebarNavSection;

export function isNavSection(item: SidebarNavItem): item is SidebarNavSection {
  return "children" in item && Array.isArray(item.children);
}

export const SIDEBAR_NAV: SidebarNavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

export const SIDEBAR_STORAGE_ICON = LayoutDashboard;
