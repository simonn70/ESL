'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useTokenStore from '@/lib/store';
import { useAdminStore } from '@/lib/adminStore';

export default function DashboardEntryPage() {
  const router = useRouter();
  const store = useTokenStore() as { userType: string | null };
  const { userType } = store;
  const { token: adminToken } = useAdminStore();

  useEffect(() => {
    if (adminToken) {
      router.replace('/dashboard/admin');
      return;
    }

    if (userType === 'admin') {
      router.replace('/admin/login');
      return;
    }

    if (userType === 'member') {
      router.replace('/dashboard/partner');
      return;
    }

    router.replace('/sign-in');
  }, [adminToken, router, userType]);

  return (
    <div className="min-h-screen bg-[#eef0f8] flex items-center justify-center">
      <div className="rounded-[28px] border border-white/80 bg-white px-8 py-6 text-center shadow-[0_20px_60px_rgba(85,89,124,0.08)]">
        <p className="text-sm text-slate-500">Loading your dashboard...</p>
      </div>
    </div>
  );
}
