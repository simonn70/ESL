'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminStore } from '@/lib/adminStore';
import { dashboardHomeFor } from '@/lib/dashboardAccess';

export default function DashboardEntryPage() {
  const router = useRouter();
  const { admin, hasHydrated, sessionStatus, verifyToken } = useAdminStore();

  useEffect(() => {
    if (!hasHydrated) return;
    if (sessionStatus === 'authenticated') {
      router.replace(dashboardHomeFor(admin));
      return;
    }
    if (sessionStatus === 'idle') void verifyToken();
    if (sessionStatus === 'unauthenticated') router.replace('/admin/login');
  }, [admin, hasHydrated, router, sessionStatus, verifyToken]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-page">
      <div className="rounded-[28px] border border-white/80 bg-white px-8 py-6 text-center shadow-[0_20px_60px_rgba(85,89,124,0.08)]">
        <p className="text-sm text-slate-500">Loading your dashboard...</p>
      </div>
    </div>
  );
}
