"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Download, Gauge, Globe } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, LoadingButton } from "@/components/dashboard/admin/AdminPrimitives";

export default function EventOverviewPage({ params }: { params: { eventId: string } }) {
  const { token } = useAdminStore();
  const [metrics, setMetrics] = useState<any>(null);
  const [event, setEvent] = useState<any>(null);
  const [regBusy, setRegBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [regUrl, setRegUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
  const jsonHeaders = useMemo(
    () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }),
    [token]
  );

  const loadMetrics = async () => {
    if (!token) return;
    setLoading(true);
    const response = await fetch(`/api/stempass/events/${params.eventId}/dashboard`, { headers });
    const data = await response.json();
    setLoading(false);
    if (response.ok) setMetrics(data.metrics);
    else setError(data.error || "Could not load event metrics");
  };

  const loadEvent = async () => {
    if (!token) return;
    const response = await fetch(`/api/stempass/events/${params.eventId}`, { headers });
    const data = await response.json();
    if (response.ok) setEvent(data.event);
  };

  const toggleRegistration = async () => {
    if (!event) return;
    setRegBusy(true);
    const nextOpen = !event.registrationSettings?.open;
    const response = await fetch(`/api/stempass/events/${params.eventId}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ registrationSettings: { ...(event.registrationSettings || {}), open: nextOpen } }),
    });
    const data = await response.json();
    setRegBusy(false);
    if (response.ok) setEvent(data.event);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(regUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  useEffect(() => {
    loadMetrics();
    loadEvent();
  }, [token, params.eventId]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setRegUrl(`${window.location.origin}/register/${params.eventId}`);
    }
  }, [params.eventId]);

  const exportAttendance = async () => {
    setExporting(true);
    const response = await fetch(`/api/stempass/reports/export?eventId=${params.eventId}&type=attendance`, { headers });
    const text = await response.text();
    const blob = new Blob([text], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "stempass-event-attendance.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    setExporting(false);
  };

  const cards = [
    ["Guests", metrics?.totalAttendees ?? 0],
    ["Checked in", metrics?.checkedIn ?? 0],
    ["Pending", metrics?.pending ?? 0],
    ["Tags available", metrics?.tagsAvailable ?? 0],
  ];

  return (
    <div className="space-y-5">
      {error ? <AdminNotice type="error" title="Metrics unavailable" message={error} /> : null}

      <section className="grid gap-3 md:grid-cols-4">
        {cards.map(([label, value]) => (
          <AdminCard key={label} className="p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
            <p className="mt-3 text-3xl font-semibold text-slate-950">{loading ? "..." : value}</p>
          </AdminCard>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <AdminCard className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Gauge size={18} className="text-blue-700" />
              <h3 className="font-semibold text-slate-950">Event progress</h3>
            </div>
            <LoadingButton loading={exporting} onClick={exportAttendance} className="bg-slate-950 text-white">
              <Download size={16} />
              Export
            </LoadingButton>
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-700">Check-in completion</span>
              <span className="font-semibold text-slate-950">{metrics?.checkInRate ?? 0}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-blue-700" style={{ width: `${Math.min(metrics?.checkInRate ?? 0, 100)}%` }} />
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["Readiness", `${metrics?.eventReadinessScore ?? 0}%`],
              ["Tags assigned", metrics?.tagsAssigned ?? 0],
              ["No-shows", metrics?.noShows ?? 0],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-surface-subtle p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
                <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard className="p-4">
          <h3 className="font-semibold text-slate-950">Work this event</h3>
          <div className="mt-3 space-y-2">
            {[
              ["Manage attendees", `/dashboard/admin/events/${params.eventId}/attendees`],
              ["Open scanner", `/dashboard/admin/events/${params.eventId}/registration`],
              ["Manage tags", `/dashboard/admin/events/${params.eventId}/tags`],
            ].map(([label, href]) => (
              <Link key={label} href={href} className="flex items-center justify-between rounded-lg bg-surface-subtle px-3 py-2 text-sm font-semibold text-slate-700 hover:text-slate-950">
                {label}
                <ArrowRight size={14} />
              </Link>
            ))}
          </div>
        </AdminCard>
      </section>

      <AdminCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe size={18} className="text-brand" />
            <div>
              <h3 className="font-semibold text-slate-950">Public registration</h3>
              <p className="mt-0.5 text-sm text-slate-500">Share a link for guests to self-register and receive their pass.</p>
            </div>
          </div>
          <LoadingButton
            loading={regBusy}
            onClick={toggleRegistration}
            disabled={!event}
            className={event?.registrationSettings?.open ? "bg-red-50 text-red-600" : "bg-green-600 text-white"}
          >
            {event?.registrationSettings?.open ? "Close registration" : "Open registration"}
          </LoadingButton>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-surface-subtle px-3 py-2.5">
          <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${event?.registrationSettings?.open ? "bg-success-tint text-success" : "bg-slate-200 text-slate-600"}`}>
            {event?.registrationSettings?.open ? "Open" : "Closed"}
          </span>
          <code className="min-w-0 flex-1 truncate text-sm text-slate-600">{regUrl || "..."}</code>
          <button onClick={copyLink} className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </AdminCard>

      <AdminCard className="p-4">
        <h3 className="font-semibold text-slate-950">Recent check-ins</h3>
        <div className="mt-3 divide-y divide-slate-100">
          {metrics?.recentCheckIns?.length ? metrics.recentCheckIns.map((attendee: any) => (
            <div key={attendee._id} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-950">{attendee.firstName} {attendee.lastName}</p>
                <p className="mt-1 text-xs text-slate-500">{attendee.company || "Guest"} / {attendee.tagCode || "No tag"}</p>
              </div>
              <span className="rounded-md bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
                {attendee.checkedInAt ? new Date(attendee.checkedInAt).toLocaleTimeString() : "Now"}
              </span>
            </div>
          )) : <EmptyState title="No check-ins yet" description="Once this event starts receiving scans, the latest entries will appear here." />}
        </div>
      </AdminCard>
    </div>
  );
}
