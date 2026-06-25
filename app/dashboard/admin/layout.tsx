'use client';

import React from 'react';
import AdminShell from '@/components/dashboard/admin/AdminShell';
import { usePathname } from 'next/navigation';

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  '/dashboard/admin': {
    title: 'Today’s event operations at a glance.',
    subtitle: 'Monitor attendance, check-in flow, seat readiness, and exceptions from one control surface.',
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
    subtitle: 'Invite teammates, set who can manage events, scan, assign seats, and view reports.',
  },
  '/dashboard/admin/settings': {
    title: 'Configure the workspace.',
    subtitle: 'Set venue defaults, check-in policies, QR behavior, notifications, branding, and admin preferences.',
  },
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
      subtitle: 'Track the selected event’s guests, check-in, seating, and live metrics in one place.',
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
