'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Mail, MapPin, RadioTower } from 'lucide-react';

const ShopFooter = () => {
  return (
    <footer id="contact" className="mt-24">
      <div className="container-custom">
        <div className="overflow-hidden rounded-[38px] border border-white/80 bg-white shadow-[0_24px_70px_rgba(85,89,124,0.08)]">
          <div className="grid gap-10 p-8 md:p-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7c6cf7] text-sm font-bold text-white">
                  SP
                </div>
                <div>
                  <p className="font-playfair text-2xl text-slate-950">StemPass</p>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Event OS</p>
                </div>
              </div>
              <p className="mt-5 max-w-lg text-sm leading-7 text-slate-500">
                StemPass helps event teams manage attendees, QR registration, tag-shell sync, and seating in one softer, faster, more organized workflow.
              </p>
            </div>

            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Explore</p>
              <div className="space-y-3 text-sm text-slate-600">
                <Link href="#platform" className="block transition-colors hover:text-[#6f5df6]">Platform</Link>
                <Link href="#workflow" className="block transition-colors hover:text-[#6f5df6]">Workflow</Link>
                <Link href="#features" className="block transition-colors hover:text-[#6f5df6]">Features</Link>
                <Link href="/admin/login" className="block transition-colors hover:text-[#6f5df6]">Dashboard</Link>
              </div>
            </div>

            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Contact</p>
              <div className="space-y-4 text-sm text-slate-600">
                <p className="flex items-center gap-3">
                  <Mail size={16} className="text-[#7c6cf7]" />
                  hello@stempass.io
                </p>
                <p className="flex items-center gap-3">
                  <RadioTower size={16} className="text-[#7c6cf7]" />
                  Smart tag-shell support
                </p>
                <p className="flex items-center gap-3">
                  <MapPin size={16} className="text-[#7c6cf7]" />
                  Built for modern venues
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-[#ececf5] px-8 py-5 text-sm text-slate-500 md:flex-row md:items-center md:justify-between">
            <p>© 2026 StemPass. Smart check-in. Seamless seating.</p>
            <Link href="/admin/login" className="inline-flex items-center gap-2 text-[#6f5df6] transition-colors hover:text-[#5d4df0]">
              Explore the dashboard
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default ShopFooter;
