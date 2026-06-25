'use client';

import { useState } from 'react';
import { Phone } from 'lucide-react';
import { useRouter } from 'next/navigation';
import AuthShell from '@/components/auth/AuthShell';

export default function RequestCode() {
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const r = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!contact) {
      setError('Contact number is required');
      return;
    }

    setError('');
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/request-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contact }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'An error occurred');
      }

      setMessage('A verification code has been sent to your phone.');
      setTimeout(() => {
        r.push('/reset-pass');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Password Recovery"
      title="Request a verification code."
      description="Enter your contact number and we&apos;ll send a code so you can securely continue the reset process."
    >
      <div>
        <h2 className="text-3xl text-slate-950">Forgot password</h2>
        <p className="mt-2 text-sm text-slate-500">We&apos;ll send a verification code to your contact number.</p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="contact" className="mb-2 block text-sm font-medium text-slate-700">
            Contact number
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="contact"
              name="contact"
              type="tel"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="0241234567"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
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
          {loading ? 'Sending code...' : 'Send verification code'}
        </button>
      </form>
    </AuthShell>
  );
}
