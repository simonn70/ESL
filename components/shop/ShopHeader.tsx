'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';

const links = [
  { label: 'Platform', href: '#platform' },
  { label: 'Workflow', href: '#workflow' },
  { label: 'Features', href: '#features' },
  { label: 'Contact', href: '#contact' },
];

const ShopHeader = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-[#f6f7fc]/85 backdrop-blur-xl">
      <div className="container-custom">
        <div className="flex items-center justify-between py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7c6cf7] text-sm font-bold text-white shadow-[0_12px_30px_rgba(124,108,247,0.3)]">
              SP
            </div>
            <div>
              <p className="font-playfair text-xl text-slate-950">StemPass</p>
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-400">Event OS</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <Link key={link.label} href={link.href} className="text-sm font-medium text-slate-600 transition-colors hover:text-[#6f5df6]">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link href="/sign-in" className="rounded-full border border-[#e3e5f1] bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-[#d4d7ea] hover:bg-[#fbfbfe]">
              Sign In
            </Link>
            <Link href="/admin/login" className="inline-flex items-center gap-2 rounded-full bg-[#7c6cf7] px-5 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#6f5df6]">
              Open Dashboard
              <ArrowRight size={16} />
            </Link>
          </div>

          <button
            onClick={() => setOpen((value) => !value)}
            className="rounded-full border border-[#e3e5f1] bg-white p-3 text-slate-700 md:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-[#e7e8f3] bg-white md:hidden"
          >
            <nav className="container-custom flex flex-col gap-4 py-5">
              {links.map((link) => (
                <Link key={link.label} href={link.href} onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">
                  {link.label}
                </Link>
              ))}
              <Link href="/sign-in" className="rounded-full border border-[#e3e5f1] bg-white px-5 py-3 text-center text-sm font-semibold text-slate-700">
                Sign In
              </Link>
              <Link href="/admin/login" className="rounded-full bg-[#7c6cf7] px-5 py-3 text-center text-sm font-semibold text-white">
                Open Dashboard
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default ShopHeader;
