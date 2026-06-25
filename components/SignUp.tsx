import Link from 'next/link';
import { User, Mail, Lock } from 'lucide-react';
import AuthShell from '@/components/auth/AuthShell';

export default function SignUp() {
  return (
    <AuthShell
      eyebrow="Workspace Setup"
      title="Create your StemPass account."
      description="Set up your account to manage events, attendees, registration flows, and seating operations from a unified dashboard."
      footer={
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/sign-in" className="font-semibold text-[#6f5df6] hover:text-[#5d4df0]">
            Sign in
          </Link>
        </p>
      }
    >
      <div>
        <h2 className="text-3xl text-slate-950">Create account</h2>
        <p className="mt-2 text-sm text-slate-500">Get your team ready for smarter event operations.</p>
      </div>

      <form className="mt-8 space-y-5">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
            Full name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="John Doe"
            />
          </div>
        </div>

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
              autoComplete="new-password"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="Create a password"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password-confirm" className="mb-2 block text-sm font-medium text-slate-700">
            Confirm password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="password-confirm"
              name="password-confirm"
              type="password"
              autoComplete="new-password"
              required
              className="w-full rounded-2xl border border-[#e3e5f1] bg-[#fbfbfe] py-3 pl-12 pr-4 text-slate-900 outline-none transition focus:border-[#b8b0ff] focus:bg-white"
              placeholder="Confirm your password"
            />
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-2xl bg-[#fbfbfe] px-4 py-4 text-sm text-slate-600">
          <input type="checkbox" required className="mt-0.5 h-4 w-4 rounded border-[#d8dbea] text-[#7c6cf7]" />
          <span>
            I agree to the{' '}
            <a href="#" className="font-semibold text-[#6f5df6] hover:text-[#5d4df0]">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="font-semibold text-[#6f5df6] hover:text-[#5d4df0]">
              Privacy Policy
            </a>
            .
          </span>
        </label>

        <button
          type="submit"
          className="w-full rounded-2xl bg-[#7c6cf7] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6f5df6]"
        >
          Sign up
        </button>
      </form>
    </AuthShell>
  );
}
