'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, RadioTower, Sparkles } from 'lucide-react';

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

const AuthShell = ({ eyebrow, title, description, children, footer }: AuthShellProps) => {
  return (
    <div className="min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f6f7fc_0%,#eef0f8_100%)]">
      <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-[#ddd6ff] blur-3xl" />
      <div className="absolute right-0 top-20 h-72 w-72 rounded-full bg-[#ffe3c2] blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-60 w-60 rounded-full bg-[#e7ecff] blur-3xl" />

      <div className="container-custom relative flex min-h-screen items-center py-10">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[36px] border border-white/80 bg-[linear-gradient(145deg,#ffffff_0%,#f8f4ff_45%,#fff6ee_100%)] p-8 shadow-[0_24px_80px_rgba(85,89,124,0.1)] md:p-10">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-[#6f5df6]">
              <ArrowLeft size={16} />
              Back to website
            </Link>

            <div className="mt-10 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7c6cf7] text-sm font-bold text-white shadow-[0_12px_30px_rgba(124,108,247,0.3)]">
                SP
              </div>
              <div>
                <p className="font-playfair text-2xl text-slate-950">StemPass</p>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Event OS</p>
              </div>
            </div>

            <div className="mt-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#ddd9ff] bg-[#f5f2ff] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#6f5df6]">
                <Sparkles size={14} />
                {eyebrow}
              </div>
              <h1 className="mt-5 max-w-lg text-4xl leading-tight text-slate-950 md:text-5xl">{title}</h1>
              <p className="mt-4 max-w-xl text-base leading-8 text-slate-600">{description}</p>
            </div>

            <div className="mt-10 rounded-[28px] border border-white/80 bg-white/70 p-5">
              <div className="space-y-4">
                {[
                  'Access the same event workspace your team uses daily.',
                  'Recover credentials without leaving the StemPass system.',
                  'Stay inside one visual language from sign-in to dashboard.',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-2xl bg-[#f0edff] text-[#6f5df6]">
                      <RadioTower size={16} />
                    </div>
                    <p className="text-sm leading-6 text-slate-600">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[36px] border border-white/80 bg-white p-6 shadow-[0_24px_80px_rgba(85,89,124,0.1)] md:p-8">
            {children}
            {footer ? <div className="mt-6">{footer}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthShell;
