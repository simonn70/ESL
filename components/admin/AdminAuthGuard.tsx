'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminStore } from '@/lib/adminStore';

const AdminAuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { admin, token, verifyToken, isLoading, setLoading } = useAdminStore();
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      if (!token) {
        router.push('/admin/login');
        return;
      }

      setLoading(true);
      const isValid = await verifyToken();
      setLoading(false);

      if (!isValid) {
        router.push('/admin/login');
      }
    };

    checkAuth();
  }, [token, router, verifyToken, setLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (!admin || !token) {
    return null; // Will redirect to login
  }

  return <>{children}</>;
};

export default AdminAuthGuard;