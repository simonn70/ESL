'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LegacyAdminDashboardPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/admin');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#eef0f8] flex items-center justify-center">
      <div className="rounded-[28px] border border-white/80 bg-white px-8 py-6 text-center shadow-[0_20px_60px_rgba(85,89,124,0.08)]">
        <p className="text-sm text-slate-500">Redirecting to the new admin dashboard...</p>
      </div>
    </div>
  );
}
