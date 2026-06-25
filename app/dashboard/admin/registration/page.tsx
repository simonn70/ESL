"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, QrCode, ShieldCheck } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, FieldLabel, LoadingButton, inputClass } from "@/components/dashboard/admin/AdminPrimitives";

export default function RegistrationPage() {
  const { token } = useAdminStore();
  const [events, setEvents] = useState<any[]>([]);
  const [eventId, setEventId] = useState("");
  const [scanToken, setScanToken] = useState("");
  const [result, setResult] = useState<any>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(false);
  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);

  const loadEvents = async () => {
    if (!token) return;
    const response = await fetch("/api/stempass/events", { headers });
    const data = await response.json();
    if (response.ok) {
      setEvents(data.events || []);
      setEventId((current) => current || data.events?.[0]?._id || "");
    }
  };

  const loadMetrics = async () => {
    if (!token || !eventId) return;
    const response = await fetch(`/api/stempass/events/${eventId}/dashboard`, { headers });
    const data = await response.json();
    if (response.ok) setMetrics(data.metrics);
  };

  useEffect(() => {
    loadEvents();
  }, [token]);

  useEffect(() => {
    loadMetrics();
  }, [eventId, token]);

  const scan = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setResult(null);
    setScanning(true);
    const response = await fetch("/api/stempass/check-in", {
      method: "POST",
      headers,
      body: JSON.stringify({ eventId, token: scanToken, deviceInfo: { source: "admin-console" } }),
    });
    const data = await response.json();
    setScanning(false);
    if (!response.ok && !data.status) {
      setError(data.error || "Scan failed");
      return;
    }
    setResult(data);
    setScanToken("");
    loadMetrics();
  };

  const success = result?.status === "success";
  const warning = result && !success;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <AdminCard className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-white">
            <QrCode size={19} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Scanner</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">Validate a QR pass</h2>
            <p className="mt-1 text-sm text-slate-500">Scan or paste the token. The result appears instantly with seat guidance.</p>
          </div>
        </div>

        <form onSubmit={scan} className="mt-5 space-y-4">
          <FieldLabel label="Event">
            <select value={eventId} onChange={(event) => setEventId(event.target.value)} className={inputClass}>
              {events.map((event) => <option key={event._id} value={event._id}>{event.name}</option>)}
            </select>
          </FieldLabel>
          <FieldLabel label="QR token">
            <input
              value={scanToken}
              onChange={(event) => setScanToken(event.target.value)}
              placeholder="Scan or paste QR token"
              className={`${inputClass} h-12 text-base`}
              autoFocus
            />
          </FieldLabel>
          <LoadingButton loading={scanning} disabled={!scanToken.trim() || !eventId} className="w-full bg-slate-950 text-white">
            Validate pass
          </LoadingButton>
        </form>

        <div className="mt-4 space-y-3">
          {error ? <AdminNotice type="error" title="Scan failed" message={error} /> : null}
          {success ? <AdminNotice type="success" title="Checked in" message="The attendee has been admitted successfully." /> : null}
          {warning ? <AdminNotice type="info" title={result.status?.replaceAll("_", " ") || "Scan result"} message={result.error || "This pass needs attention before admission."} /> : null}
        </div>

        {result?.attendee ? (
          <div className="mt-4 rounded-lg border border-slate-200 bg-surface-subtle p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Attendee</p>
                <h3 className="mt-1 text-2xl font-semibold text-slate-950">{result.attendee.firstName} {result.attendee.lastName}</h3>
                <p className="mt-1 text-sm text-slate-600">{result.attendee.company || "Guest"} / {result.attendee.email}</p>
              </div>
              {success ? <CheckCircle2 className="text-green-600" size={28} /> : null}
            </div>
            <div className="mt-4 rounded-lg bg-white px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Seat guidance</p>
              <p className="mt-1 text-lg font-semibold text-slate-950">{result.seatGuidance}</p>
            </div>
          </div>
        ) : null}
      </AdminCard>

      <section className="space-y-5">
        <AdminCard className="p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-green-700" />
            <h3 className="font-semibold text-slate-950">Live status</h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["API", "Healthy"],
              ["Checked in", metrics?.checkedIn ?? 0],
              ["Pending", metrics?.pending ?? 0],
              ["Rate", `${metrics?.checkInRate ?? 0}%`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-surface-subtle px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
                <p className="mt-2 font-semibold text-slate-950">{value}</p>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard className="p-4">
          <h3 className="font-semibold text-slate-950">Recent check-ins</h3>
          <div className="mt-3 divide-y divide-slate-100">
            {metrics?.recentCheckIns?.length ? metrics.recentCheckIns.map((attendee: any) => (
              <div key={attendee._id} className="py-3">
                <p className="text-sm font-semibold text-slate-950">{attendee.firstName} {attendee.lastName}</p>
                <p className="mt-1 text-xs text-slate-500">{attendee.seatLabel || "No seat"} / {attendee.checkedInAt ? new Date(attendee.checkedInAt).toLocaleTimeString() : ""}</p>
              </div>
            )) : <EmptyState title="No scans yet" description="Validated attendees will appear here as soon as check-in starts." />}
          </div>
        </AdminCard>
      </section>
    </div>
  );
}
