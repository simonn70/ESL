"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Armchair, BarChart3, ClipboardList, QrCode, Users } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice } from "@/components/dashboard/admin/AdminPrimitives";

const statusTone: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  live: "bg-green-50 text-green-700 border-green-200",
  closed: "bg-amber-50 text-amber-800 border-amber-200",
  archived: "bg-red-50 text-red-700 border-red-200",
};

export default function EventWorkspaceShell({
  eventId,
  children,
}: {
  eventId: string;
  children: React.ReactNode;
}) {
  const { token } = useAdminStore();
  const pathname = usePathname();
  const [event, setEvent] = useState<any>(null);
  const [error, setError] = useState("");
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  useEffect(() => {
    const loadEvent = async () => {
      if (!token || !eventId) return;
      const response = await fetch(`/api/stempass/events/${eventId}`, { headers });
      const data = await response.json();
      if (response.ok) setEvent(data.event);
      else setError(data.error || "Could not load event workspace");
    };

    loadEvent();
  }, [token, eventId]);

  const tabs = [
    { label: "Overview", href: `/dashboard/admin/events/${eventId}`, icon: ClipboardList },
    { label: "Attendees", href: `/dashboard/admin/events/${eventId}/attendees`, icon: Users },
    { label: "Check-in", href: `/dashboard/admin/events/${eventId}/registration`, icon: QrCode },
    { label: "Seats", href: `/dashboard/admin/events/${eventId}/seats`, icon: Armchair },
    { label: "Reports", href: `/dashboard/admin/events/${eventId}/reports`, icon: BarChart3 },
  ];

  return (
    <div className="space-y-5">
      <AdminCard className="p-4">
        <Link href="/dashboard/admin/events" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950">
          <ArrowLeft size={16} />
          All events
        </Link>

        <div className="mt-4 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-2xl font-semibold text-slate-950">{event?.name || "Loading event..."}</h2>
              {event?.status ? (
                <span className={`rounded-md border px-2 py-1 text-xs font-semibold capitalize ${statusTone[event.status] || statusTone.draft}`}>
                  {event.status}
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-sm text-slate-500">
              {event ? `${event.venue} / ${new Date(event.startDateTime).toLocaleString()} / ${event.capacity} capacity` : "Preparing event workspace..."}
            </p>
          </div>

          <nav className="flex gap-2 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    active ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-700 hover:text-slate-950"
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {error ? <div className="mt-4"><AdminNotice type="error" title="Event unavailable" message={error} /></div> : null}
      </AdminCard>

      {children}
    </div>
  );
}
