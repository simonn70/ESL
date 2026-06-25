import type { LucideIcon } from 'lucide-react';
import { CalendarDays, LayoutDashboard, Settings } from 'lucide-react';

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const adminNavItems: AdminNavItem[] = [
  { label: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
  { label: 'Events', href: '/dashboard/admin/events', icon: CalendarDays },
  { label: 'Settings', href: '/dashboard/admin/settings', icon: Settings },
];
