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
  '/dashboard/admin/attendees': {
    title: 'Build the guest list.',
    subtitle: 'Add guests, import lists, manage QR passes, and resolve seat assignment before doors open.',
  },
  '/dashboard/admin/registration': {
    title: 'Run check-in with confidence.',
    subtitle: 'Scan QR passes, identify duplicate attempts, and give staff immediate seat guidance.',
  },
  '/dashboard/admin/seats': {
    title: 'Design and control the seat map.',
    subtitle: 'Generate sections, drag seats into place, assign guests, and block seats that should stay unavailable.',
  },
  '/dashboard/admin/settings': {
    title: 'Configure the workspace.',
    subtitle: 'Set venue defaults, check-in policies, QR behavior, notifications, branding, and admin preferences.',
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const meta = pathname.startsWith('/dashboard/admin/events/')
    ? {
        title: 'Event workspace.',
        subtitle: 'Track the selected event’s guests, check-in, seating, and live metrics in one place.',
      }
    : pageMeta[pathname] ?? pageMeta['/dashboard/admin'];

  return (
    <AdminShell title={meta.title} subtitle={meta.subtitle}>
      {children}
    </AdminShell>
  );
}
