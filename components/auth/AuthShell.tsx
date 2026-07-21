import React from "react";
import Link from "next/link";
import { ArrowLeft, Check, Radio } from "lucide-react";

export default function AuthShell({ eyebrow, title, description, children, footer }: { eyebrow: string; title: string; description: string; children: React.ReactNode; footer: React.ReactNode }) {
  return <main className="min-h-screen bg-white text-slate-950">
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(520px,.95fr)]">
      <section className="relative hidden overflow-hidden bg-slate-950 px-10 py-9 text-white lg:flex lg:flex-col xl:px-16 xl:py-12">
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.055)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.055)_1px,transparent_1px)] [background-size:42px_42px]"/>
        <div className="absolute -right-32 top-24 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl"/><div className="absolute -bottom-32 left-8 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"/>
        <div className="relative z-10 flex items-center justify-between"><Link href="/" className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500 text-sm font-bold">SP</div><div><p className="font-semibold">StemPass</p><p className="text-xs text-slate-400">Event operations platform</p></div></Link><Link href="/" className="flex items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft size={16}/>Back to website</Link></div>
        <div className="relative z-10 my-auto max-w-xl py-16"><div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-violet-200"><Radio size={14}/>Event operations</div><h2 className="mt-7 text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">Everything your event team needs.</h2><p className="mt-5 max-w-md text-base leading-7 text-slate-300">Manage guests, check-in, and smart tags from one secure workspace.</p>
          <div className="mt-9 space-y-3">{["Fast event-day check-in","Role-based team access","Traceable tag usage"].map((label)=><div key={label} className="flex items-center gap-3 text-sm text-slate-200"><span className="grid h-6 w-6 place-items-center rounded-full bg-violet-500/20 text-violet-300"><Check size={13}/></span>{label}</div>)}</div>
        </div>
        <p className="relative z-10 text-xs text-slate-500">Secure access · Usage-based tag billing · Organization controls</p>
      </section>
      <section className="flex min-h-screen flex-col bg-slate-50/70">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 lg:hidden"><Link href="/" className="flex items-center gap-2"><div className="grid h-9 w-9 place-items-center rounded-lg bg-slate-950 text-xs font-bold text-white">SP</div><span className="font-semibold">StemPass</span></Link><Link href="/" className="text-sm font-medium text-slate-500">Back</Link></div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:px-12"><div className="w-full max-w-md"><p className="text-xs font-semibold uppercase tracking-[.18em] text-violet-600">{eyebrow}</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1><p className="mt-3 text-sm leading-6 text-slate-600">{description}</p><div className="mt-8">{children}</div><div className="mt-7 border-t border-slate-200 pt-6 text-center text-sm text-slate-600">{footer}</div></div></div>
        <div className="px-6 py-5 text-center text-xs text-slate-400">By continuing, you agree to the StemPass terms and privacy policy.</div>
      </section>
    </div>
  </main>;
}
