"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, Search, X } from "lucide-react";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import { useAdminStore } from "@/lib/adminStore";
import { canAccessNavItem, DashboardNavGroup, DashboardRole } from "@/lib/dashboardNavigation";

type Props = { productLabel: string; workspaceLabel: string; role: DashboardRole; navigation: DashboardNavGroup[]; title: string; subtitle?: string; children: React.ReactNode; requireAdminSession?: boolean };

export default function DashboardShell({ productLabel, workspaceLabel, role, navigation, title, subtitle, children, requireAdminSession = true }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { admin, verifyToken, logout, hasHydrated, sessionStatus } = useAdminStore();

  useEffect(() => {
    if (!requireAdminSession || !hasHydrated) return;
    void verifyToken().then((valid) => { if (!valid) router.replace("/admin/login"); });
  }, [hasHydrated, requireAdminSession, router, verifyToken]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", close); };
  }, [mobileOpen]);

  if (requireAdminSession && (!hasHydrated || sessionStatus === "idle" || sessionStatus === "checking" || sessionStatus === "unauthenticated")) return <DashboardSkeleton />;

  const groups = navigation.map((group) => ({ ...group, items: group.items.filter((item) => canAccessNavItem(item, role)) })).filter((group) => group.items.length);
  const allItems = navigation.flatMap((group) => group.items).sort((a, b) => b.href.length - a.href.length);
  const matchedItem = allItems.find((item) => item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));
  const accessDenied = Boolean(matchedItem && !canAccessNavItem(matchedItem, role));

  const sidebar = <div className="flex h-full flex-col bg-slate-950 text-slate-200">
    <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5"><div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-500 font-bold text-white">SP</div><div className="min-w-0"><p className="font-semibold text-white">{productLabel}</p><p className="truncate text-xs text-slate-400">{workspaceLabel}</p></div><button className="ml-auto rounded-lg p-2 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20}/></button></div>
    <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label={`${workspaceLabel} navigation`}>{groups.map((group) => <div key={group.label} className="mb-6"><p className="px-3 text-[11px] font-semibold uppercase tracking-[.18em] text-slate-500">{group.label}</p><div className="mt-2 space-y-1">{group.items.map((item) => { const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`); const Icon = item.icon; return <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-white text-slate-950" : "text-slate-300 hover:bg-white/10 hover:text-white"}`} aria-current={active ? "page" : undefined}><Icon size={17}/><span>{item.label}</span></Link>; })}</div></div>)}</nav>
    <div className="border-t border-white/10 p-3"><div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2"><div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500 text-xs font-bold text-white">{admin?.name?.[0] || "A"}</div><div className="min-w-0"><p className="truncate text-sm font-medium text-white">{admin?.name || "Attendee"}</p><p className="truncate text-xs capitalize text-slate-400">{role.replaceAll("_", " ")}</p></div></div>{requireAdminSession ? <button onClick={() => { logout(); router.push("/admin/login"); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-red-500/10 hover:text-red-300"><LogOut size={17}/>Sign out</button> : null}</div>
  </div>;

  return <div className="min-h-screen bg-slate-50 text-slate-950"><aside className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">{sidebar}</aside>{mobileOpen ? <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu"><button className="absolute inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay"/><aside className="relative h-full w-72 shadow-2xl">{sidebar}</aside></div> : null}<div className="lg:pl-72"><header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-7"><button className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19}/></button><label className="hidden h-10 max-w-lg flex-1 items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm text-slate-500 md:flex"><Search size={16}/><span className="sr-only">Search workspace</span><input className="w-full bg-transparent outline-none" placeholder="Search this workspace"/></label><div className="ml-auto flex items-center gap-2"><button className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label="Notifications"><Bell size={17}/></button><button className="hidden items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 sm:flex">{admin?.name || "Account"}<ChevronDown size={15}/></button></div></header><main className="px-4 py-6 md:px-7 md:py-8"><div className="mx-auto max-w-[1500px]"><div className="mb-7"><h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{accessDenied ? "Access restricted" : title}</h1>{subtitle ? <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{accessDenied ? "Your organization role does not permit access to this page." : subtitle}</p> : null}</div>{accessDenied ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">Ask an organization owner to update your role if you need access.</div> : children}</div></main></div></div>;
}
