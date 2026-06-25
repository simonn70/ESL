'use client';

import { useState } from 'react';
import { Key, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import AuthShell from '@/components/auth/AuthShell';

export default function SetNewPassword() {
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!code || !newPassword || !confirmPassword) {
      setError('All fields are required');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setError('');
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'An error occurred');
      }

      setMessage('Your password has been reset successfully.');
      router.push('/sign-in');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Password Recovery"
      title="Set a new password."
      description="Enter the verification code you received and choose a new password to restore access to your StemPass workspace."
    >
      <div>
        <h2 className="text-3xl text-slate-950">Reset password</h2>
        <p className="mt-2 text-sm text-slate-500">Finish the recovery process and get back into your account.</p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="code" className="mb-2 block text-sm font-medium text-slate-700">
            Verification code
          </label>
          <div className="relative">
            <Key className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="code"
              name="code"
              type="text"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="Enter verification code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="newPassword" className="mb-2 block text-sm font-medium text-slate-700">
            New password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-slate-700">
            Confirm password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        {error ? <div className="rounded-2xl bg-[#fff1f1] px-4 py-3 text-sm text-red-600">{error}</div> : null}
        {message ? <div className="rounded-2xl bg-[#eefaf3] px-4 py-3 text-sm text-green-600">{message}</div> : null}

        <button
          type="submit"
          className="w-full rounded-2xl bg-[#7c6cf7] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6f5df6]"
          disabled={loading}
        >
          {loading ? 'Setting password...' : 'Set new password'}
        </button>
      </form>
    </AuthShell>
  );
}
