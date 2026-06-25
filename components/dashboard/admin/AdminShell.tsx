'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  CalendarPlus,
  ChevronRight,
  LogOut,
  Search,
  Settings,
  LayoutDashboard,
} from 'lucide-react';
import { useAdminStore } from '@/lib/adminStore';
import { adminNavItems } from '@/lib/stempassAdminData';

type AdminShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

const pageKicker: Record<string, string> = {
  '/dashboard/admin': 'Command center',
  '/dashboard/admin/events': 'Plan',
  '/dashboard/admin/settings': 'Configure',
};

const quickActions = [
  { label: 'New event', href: '/dashboard/admin/events', icon: CalendarPlus },
  { label: 'Open events', href: '/dashboard/admin/events', icon: LayoutDashboard },
  { label: 'Settings', href: '/dashboard/admin/settings', icon: Settings },
];

const AdminShell = ({ title, subtitle, children }: AdminShellProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { token, admin, verifyToken, logout, isLoading, setLoading } = useAdminStore();

  useEffect(() => {
    const checkAuth = async () => {
      if (!token) {
        router.replace('/admin/login');
        return;
      }

      setLoading(true);
      const isValid = await verifyToken();
      setLoading(false);

      if (!isValid) {
        router.replace('/admin/login');
      }
    };

    checkAuth();
  }, [router, token, verifyToken, setLoading]);

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="rounded-lg border border-slate-200 bg-white px-8 py-6 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-700">Loading StemPass workspace...</p>
          <p className="mt-1 text-xs text-slate-500">Checking your admin session.</p>
        </div>
      </div>
    );
  }

  if (!token) return null;

  const activeIndex = adminNavItems.findIndex((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <div className="min-h-screen bg-surface text-slate-950">
      <div className="grid min-h-screen lg:grid-cols-[264px_minmax(0,1fr)]">
        <aside className="hidden border-r border-slate-200 bg-white lg:block">
          <div className="flex h-screen flex-col px-4 py-4">
            <Link href="/dashboard/admin" className="flex items-center gap-3 rounded-lg px-2 py-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-sm font-bold text-white">
                SP
              </div>
              <div>
                <p className="text-lg font-semibold leading-none text-slate-950">StemPass</p>
                <p className="mt-1 text-xs text-slate-500">Event operations</p>
              </div>
            </Link>

            <div className="mt-6 rounded-lg border border-slate-200 bg-surface-subtle p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Workflow</p>
              <div className="mt-3 space-y-1">
                {adminNavItems.map((item, index) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const completed = activeIndex > index;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                        active
                          ? 'bg-slate-950 text-white'
                          : 'text-slate-700 hover:bg-white hover:text-slate-950'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold ${
                          active
                            ? 'bg-white text-slate-950'
                            : completed
                            ? 'bg-success-tint text-success'
                            : 'bg-white text-slate-500'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <Icon size={16} />
                      <span className="min-w-0 flex-1 truncate">{index === 0 ? 'Overview' : item.label}</span>
                      {active ? <ChevronRight size={14} /> : null}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <p className="px-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Quick actions</p>
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-surface-subtle hover:text-slate-950"
                  >
                    <Icon size={16} />
                    {action.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-auto border-t border-slate-200 pt-4">
              <Link
                href="/dashboard/admin/settings"
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-surface-subtle"
              >
                <Settings size={16} />
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="mt-1 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="flex flex-col gap-3 px-4 py-3 md:px-6 xl:px-8">
              <div className="flex items-center justify-between gap-4">
                <label className="flex h-10 w-full max-w-xl items-center gap-2 rounded-lg border border-slate-200 bg-surface-subtle px-3 text-sm text-slate-500">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Search guests, events, seats..."
                    className="w-full bg-transparent text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </label>

                <div className="flex shrink-0 items-center gap-2">
                  <button className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
                    <Bell size={16} />
                  </button>
                  <div className="hidden items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 sm:flex">
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-tint text-xs font-semibold text-brand-600">
                      {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold leading-none text-slate-900">{admin?.name || 'Admin'}</p>
                      <p className="mt-1 text-xs capitalize text-slate-500">{admin?.role?.replace('_', ' ') || 'admin'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <nav className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
                {adminNavItems.map((item, index) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                        active ? 'bg-slate-950 text-white' : 'bg-surface-subtle text-slate-700'
                      }`}
                    >
                      {index === 0 ? 'Overview' : item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </header>

          <div className="px-4 py-5 md:px-6 xl:px-8">
            <section className="mb-5 flex flex-col gap-4 border-b border-slate-200 pb-5 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {pageKicker[pathname] ?? 'Workspace'}
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-normal text-slate-950 md:text-3xl">
                  {title}
                </h1>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{subtitle}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.label}
                      href={action.href}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-950"
                    >
                      <Icon size={15} />
                      {action.label}
                    </Link>
                  );
                })}
              </div>
            </section>

            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminShell;
