'use client';

import { useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import useTokenStore from '@/lib/store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AuthShell from '@/components/auth/AuthShell';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setToken } = useTokenStore();

  const r = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Both fields are required');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      setToken(data?.token, data?.user?.role, data?.user?.name, data);

      if (data.token) {
        r.push('/dashboard/');
      }

      if (!res.ok) {
        throw new Error(data.message || 'An error occurred');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Account Access"
      title="Sign in and return to event control."
      description="Access your StemPass workspace to manage attendees, QR registration, tag-shell sync, and seating from one place."
      footer={
        <p className="text-center text-sm text-slate-500">
          Need help getting back in?{' '}
          <Link href="/reset" className="font-semibold text-[#6f5df6] hover:text-[#5d4df0]">
            Reset your password
          </Link>
        </p>
      }
    >
      <div>
        <h2 className="text-3xl text-slate-950">Sign in</h2>
        <p className="mt-2 text-sm text-slate-500">Use your admin or team account to continue.</p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        {error ? <div className="rounded-2xl bg-[#fff1f1] px-4 py-3 text-sm text-red-600">{error}</div> : null}

        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" className="h-4 w-4 rounded border-[#d8dbea] text-[#7c6cf7]" />
            Remember me
          </label>
          <Link href="/reset" className="text-sm font-semibold text-[#6f5df6] hover:text-[#5d4df0]">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className="w-full rounded-2xl bg-[#7c6cf7] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6f5df6]"
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}
