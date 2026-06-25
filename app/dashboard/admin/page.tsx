"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowRight, Download, Gauge, Users } from "lucide-react";
import Link from "next/link";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, LoadingButton } from "@/components/dashboard/admin/AdminPrimitives";

type EventItem = { _id: string; name: string; venue: string; status: string; startDateTime: string };

// Default to the event that matters right now: a live event, else the nearest
// upcoming one, else the most recent. Avoids landing on an arbitrary first row.
const pickDefaultEvent = (list: EventItem[]) => {
  if (!list.length) return "";
  const live = list.find((event) => event.status === "live");
  if (live) return live._id;
  const now = Date.now();
  const upcoming = list
    .filter((event) => new Date(event.startDateTime).valueOf() >= now)
    .sort((a, b) => new Date(a.startDateTime).valueOf() - new Date(b.startDateTime).valueOf());
  if (upcoming.length) return upcoming[0]._id;
  return list[0]._id;
};

export default function AdminOverviewPage() {
  const { token } = useAdminStore();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventId, setEventId] = useState("");
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const loadEvents = async () => {
    if (!token) return;
    setLoading(true);
    const response = await fetch("/api/stempass/events", { headers });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error || "Could not load events");
      return;
    }

    const list: EventItem[] = data.events || [];
    setEvents(list);
    setEventId((current) => current || pickDefaultEvent(list));
  };

  useEffect(() => {
    loadEvents();
  }, [token]);

  useEffect(() => {
    const loadMetrics = async () => {
      if (!token || !eventId) return;
      const response = await fetch(`/api/stempass/events/${eventId}/dashboard`, { headers });
      const data = await response.json();
      if (response.ok) setMetrics(data.metrics);
      else setError(data.error || "Could not load dashboard metrics");
    };

    loadMetrics();
  }, [eventId, token]);

  const activeEvent = events.find((event) => event._id === eventId);
  const checkInRate = metrics?.checkInRate ?? 0;

  const exportAttendance = async () => {
    if (!eventId) return;
    setExporting(true);
    const response = await fetch(`/api/stempass/reports/export?eventId=${eventId}&type=attendance`, { headers });
    const text = await response.text();
    const blob = new Blob([text], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "stempass-attendance.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    setExporting(false);
  };

  const cards = [
    { label: "Guests", value: metrics?.totalAttendees ?? 0, helper: "registered records" },
    { label: "Checked in", value: metrics?.checkedIn ?? 0, helper: `${checkInRate}% completion` },
    { label: "Pending", value: metrics?.pending ?? 0, helper: "not yet scanned" },
    { label: "Seats open", value: metrics?.seatsAvailable ?? 0, helper: `${metrics?.seatsFilled ?? 0} filled` },
  ];

  return (
    <div className="space-y-5">
      <AdminCard className="p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Active event</p>
            <h2 className="mt-1 truncate text-xl font-semibold text-slate-950">{activeEvent?.name || "Select an event"}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {activeEvent ? `${activeEvent.venue} / ${new Date(activeEvent.startDateTime).toLocaleString()}` : "No events available yet."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={eventId}
              onChange={(event) => setEventId(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
            >
              {events.map((event) => (
                <option key={event._id} value={event._id}>{event.name}</option>
              ))}
            </select>
            <LoadingButton
              onClick={exportAttendance}
              loading={exporting}
              disabled={!eventId}
              className="bg-slate-950 text-white"
            >
              <Download size={16} />
              Export
            </LoadingButton>
            {eventId ? (
              <Link href={`/dashboard/admin/events/${eventId}`} className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                Open event
              </Link>
            ) : null}
          </div>
        </div>
        {error ? <div className="mt-4"><AdminNotice type="error" title="Dashboard unavailable" message={error} /></div> : null}
      </AdminCard>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <AdminCard key={card.label} className="p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{card.label}</p>
            <div className="mt-3 flex items-end justify-between gap-3">
              <p className="text-3xl font-semibold text-slate-950">{card.value}</p>
              <p className="pb-1 text-xs font-medium text-slate-500">{card.helper}</p>
            </div>
          </AdminCard>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <AdminCard className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Gauge size={18} className="text-brand" />
                <h3 className="font-semibold text-slate-950">Check-in progress</h3>
              </div>
              <Link href={eventId ? `/dashboard/admin/events/${eventId}/registration` : "/dashboard/admin/events"} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700">
                Open scanner
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{metrics?.checkedIn ?? 0} checked in</span>
                <span className="font-semibold text-slate-950">{checkInRate}%</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(checkInRate, 100)}%` }} />
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["Readiness", `${metrics?.eventReadinessScore ?? 0}%`],
                ["No-shows", metrics?.noShows ?? 0],
                ["Warnings", metrics?.queueWarnings?.length ?? 0],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-surface-subtle px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-success" />
                <h3 className="font-semibold text-slate-950">Recent check-ins</h3>
              </div>
              <Link href={eventId ? `/dashboard/admin/events/${eventId}/attendees` : "/dashboard/admin/events"} className="text-sm font-semibold text-slate-700">View guests</Link>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {metrics?.recentCheckIns?.length ? metrics.recentCheckIns.map((attendee: any) => (
                <div key={attendee._id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-950">{attendee.firstName} {attendee.lastName}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">{attendee.company || "Guest"} / {attendee.seatLabel || "No seat"}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-success-tint px-2 py-1 text-xs font-semibold text-success">
                    {attendee.checkedInAt ? new Date(attendee.checkedInAt).toLocaleTimeString() : "Now"}
                  </span>
                </div>
              )) : (
                <p className="py-8 text-center text-sm text-slate-500">
                  {loading ? "Loading activity..." : "No check-ins yet."}
                </p>
              )}
            </div>
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-warning" />
              <h3 className="font-semibold text-slate-950">Exceptions</h3>
            </div>
            <div className="mt-3 space-y-2">
              {metrics?.queueWarnings?.length ? metrics.queueWarnings.map((warning: string) => (
                <p key={warning} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">{warning}</p>
              )) : (
                <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700">No active exceptions.</p>
              )}
            </div>
          </AdminCard>

          <AdminCard className="p-4">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-slate-700" />
              <h3 className="font-semibold text-slate-950">Next best actions</h3>
            </div>
            <div className="mt-3 space-y-2">
              {[
                ["Review guest list", eventId ? `/dashboard/admin/events/${eventId}/attendees` : "/dashboard/admin/events"],
                ["Open scanner", eventId ? `/dashboard/admin/events/${eventId}/registration` : "/dashboard/admin/events"],
                ["Adjust seat map", eventId ? `/dashboard/admin/events/${eventId}/seats` : "/dashboard/admin/events"],
              ].map(([label, href]) => (
                <Link key={label} href={href} className="flex items-center justify-between rounded-lg bg-surface-subtle px-3 py-2 text-sm font-semibold text-slate-700 hover:text-slate-950">
                  {label}
                  <ArrowRight size={14} />
                </Link>
              ))}
            </div>
          </AdminCard>
        </aside>
      </section>
    </div>
  );
}
