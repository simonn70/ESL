'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAdminStore } from '@/lib/adminStore';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const { login, isLoading, admin, verifyToken } = useAdminStore();

  useEffect(() => {
    const checkAuth = async () => {
      if (admin) {
        const isValid = await verifyToken();
        if (isValid) {
          router.replace('/dashboard/admin');
        }
      }
    };

    checkAuth();
  }, [admin, verifyToken, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    const result = await login(email, password);

    if (result.success) {
      router.push('/dashboard/admin');
    } else {
      setError(result.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f6f7fc_0%,#eef0f8_100%)]">
      <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-[#ddd6ff] blur-3xl" />
      <div className="absolute right-0 top-20 h-72 w-72 rounded-full bg-[#ffe3c2] blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-60 w-60 rounded-full bg-[#e7ecff] blur-3xl" />

      <div className="container-custom relative flex min-h-screen items-center py-10">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[36px] border border-white/80 bg-[linear-gradient(145deg,#ffffff_0%,#f8f4ff_45%,#fff6ee_100%)] p-8 shadow-[0_24px_80px_rgba(85,89,124,0.1)] md:p-10">
            <Link href="/" className="text-sm font-medium text-slate-500 transition-colors hover:text-[#6f5df6]">
              Back to StemPass
            </Link>

            <div className="mt-10 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7c6cf7] text-sm font-bold text-white shadow-[0_12px_30px_rgba(124,108,247,0.3)]">
                SP
              </div>
              <div>
                <p className="font-playfair text-2xl text-slate-950">StemPass</p>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Admin Access</p>
              </div>
            </div>

            <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-[#ddd9ff] bg-[#f5f2ff] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#6f5df6]">
              <Sparkles size={14} />
              Dedicated admin login
            </div>

            <h1 className="mt-5 max-w-lg text-4xl leading-tight text-slate-950 md:text-5xl">
              Enter the StemPass admin workspace.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-8 text-slate-600">
              This login is reserved for administrators managing events, attendees, registration flow, and seating operations.
            </p>

            <div className="mt-10 rounded-[28px] border border-white/80 bg-white/70 p-5">
              <div className="space-y-4">
                {[
                  'This route now powers the real /dashboard/admin workspace.',
                  'Admin authentication is separated from the general user sign-in flow.',
                  'Your session is verified before the dashboard loads.',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-2xl bg-[#f0edff] text-[#6f5df6]">
                      <ShieldCheck size={16} />
                    </div>
                    <p className="text-sm leading-6 text-slate-600">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[36px] border border-white/80 bg-white p-6 shadow-[0_24px_80px_rgba(85,89,124,0.1)] md:p-8">
            <div>
              <h2 className="text-3xl text-slate-950">Admin sign in</h2>
              <p className="mt-2 text-sm text-slate-500">Use your dedicated admin credentials to continue.</p>
            </div>

            {error ? (
              <div className="mt-6 rounded-2xl bg-[#fff1f1] px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
                    placeholder="admin@stempass.io"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-12 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-slate-400 hover:text-slate-600" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-2xl bg-[#7c6cf7] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6f5df6] disabled:opacity-50"
              >
                {isLoading ? 'Signing in...' : 'Sign in to admin'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
