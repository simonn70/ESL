import type { LucideIcon } from 'lucide-react';
import { CalendarDays, LayoutDashboard, Settings, ShieldCheck } from 'lucide-react';
import type { StemPassPermissions } from '@/lib/stempassPermissions';

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** If set, the item only shows when the admin has this permission (or is super_admin). */
  requires?: { area: keyof StemPassPermissions; action: string };
};

export const adminNavItems: AdminNavItem[] = [
  { label: 'Dashboard', href: '/dashboard/admin', icon: LayoutDashboard },
  { label: 'Events', href: '/dashboard/admin/events', icon: CalendarDays },
  { label: 'Admins', href: '/dashboard/admin/admins', icon: ShieldCheck, requires: { area: 'admins', action: 'manage' } },
  { label: 'Settings', href: '/dashboard/admin/settings', icon: Settings },
];
