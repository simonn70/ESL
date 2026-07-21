'use client';

import React from 'react';
import AdminShell from '@/components/dashboard/admin/AdminShell';
import { usePathname } from 'next/navigation';

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  '/dashboard/admin': {
    title: 'Today’s event operations at a glance.',
    subtitle: 'Monitor attendance, check-in flow, tag readiness, and exceptions from one control surface.',
  },
  '/dashboard/admin/events': {
    title: 'Plan and publish events.',
    subtitle: 'Create events, confirm dates and capacity, then move each event through draft, scheduled, live, and closed states.',
  },
  '/dashboard/admin/events/new': {
    title: 'Create a new event.',
    subtitle: 'Set the essentials, schedule and capacity, then review before you publish.',
  },
  '/dashboard/admin/admins': {
    title: 'Admins and roles.',
    subtitle: 'Invite teammates, set who can manage events, scan, assign tags, and view reports.',
  },
  '/dashboard/admin/settings': {
    title: 'Configure the workspace.',
    subtitle: 'Set venue defaults, check-in policies, QR behavior, notifications, branding, and admin preferences.',
  },
  '/dashboard/admin/tags': { title: 'Tag inventory.', subtitle: 'Review organization tag availability and open an event to assign tags.' },
  '/dashboard/admin/catalog': { title: 'Tag catalog.', subtitle: 'Order quantities of available tag types for your organization.' },
  '/dashboard/admin/orders': { title: 'Tag orders.', subtitle: 'Track quotations, payment, allocation, and readiness.' },
  '/dashboard/admin/reports': { title: 'Organization reports.', subtitle: 'Open event-level attendance and check-in reports from one reporting index.' },
  '/dashboard/admin/usage': { title: 'Tag usage.', subtitle: 'Track pending, billable, reported, and credited tag assignments.' },
  '/dashboard/admin/billing': { title: 'Billing and invoices.', subtitle: 'Manage payment details, current charges, invoices, and billing contacts.' },
  '/dashboard/admin/audit-log': { title: 'Audit log.', subtitle: 'Review member, event, tag, billing, and security activity.' },
  '/dashboard/admin/profile': { title: 'Organization profile.', subtitle: 'Manage workspace identity, billing contact, currency, and ownership.' },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  let meta: { title: string; subtitle: string };
  if (pathname === '/dashboard/admin/events/new') {
    meta = pageMeta['/dashboard/admin/events/new'];
  } else if (pathname.endsWith('/edit')) {
    meta = {
      title: 'Edit event.',
      subtitle: 'Update the essentials, schedule and capacity, then save your changes.',
    };
  } else if (pathname.startsWith('/dashboard/admin/events/')) {
    meta = {
      title: 'Event workspace.',
      subtitle: 'Track the selected event’s guests, check-in, electronic tags, and live metrics in one place.',
    };
  } else {
    meta = pageMeta[pathname] ?? pageMeta['/dashboard/admin'];
  }

  return (
    <AdminShell title={meta.title} subtitle={meta.subtitle}>
      {children}
    </AdminShell>
  );
}
