"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AlertTriangle, CheckCircle2, KeyRound, ShieldCheck, WifiOff, XCircle } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, EmptyState, FieldLabel, LoadingButton, inputClass } from "@/components/dashboard/admin/AdminPrimitives";

const QrScanner = dynamic(() => import("@/components/dashboard/admin/QrScanner"), {
  ssr: false,
  loading: () => <div className="grid min-h-72 place-items-center rounded-xl border border-slate-200 bg-slate-950 text-sm text-slate-300" role="status">Preparing camera scanner…</div>,
});

type ScanResult = {
  status: string;
  attendee?: any;
  tagGuidance?: string;
  error?: string;
};

const SUCCESS_STATUSES = new Set(["success"]);
const WARN_STATUSES = new Set(["already_checked_in"]);

const feedback = (kind: "success" | "warn" | "deny") => {
  try {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(kind === "success" ? 120 : kind === "warn" ? [80, 60, 80] : [200, 80, 200]);
    }
  } catch {
    /* vibration unsupported */
  }
};

export default function EventRegistrationPage({ params }: { params: { eventId: string } }) {
  const { token } = useAdminStore();
  const eventId = params.eventId;
  const [manualToken, setManualToken] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [metrics, setMetrics] = useState<any>(null);
  const [scanning, setScanning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [queueCount, setQueueCount] = useState(0);
  const [online, setOnline] = useState(true);
  const busyRef = useRef(false);
  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);

  const queueKey = `stempass-checkin-queue-${eventId}`;

  const readQueue = useCallback((): { token: string; at: number }[] => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(queueKey) || "[]");
    } catch {
      return [];
    }
  }, [queueKey]);

  const writeQueue = useCallback(
    (items: { token: string; at: number }[]) => {
      localStorage.setItem(queueKey, JSON.stringify(items));
      setQueueCount(items.length);
    },
    [queueKey]
  );

  const loadMetrics = useCallback(async () => {
    if (!token) return;
    const response = await fetch(`/api/stempass/events/${eventId}/dashboard`, { headers });
    const data = await response.json();
    if (response.ok) setMetrics(data.metrics);
  }, [token, eventId, headers]);

  // Try to send one token. Returns true if the server gave a definitive answer
  // (so it can be removed from the offline queue), false on network failure.
  const postCheckIn = useCallback(
    async (value: string): Promise<{ settled: boolean; data?: ScanResult }> => {
      try {
        const response = await fetch("/api/stempass/check-in", {
          method: "POST",
          headers,
          body: JSON.stringify({ eventId, token: value, deviceInfo: { source: "camera-scanner" } }),
        });
        const data = await response.json();
        return { settled: true, data };
      } catch {
        return { settled: false };
      }
    },
    [headers, eventId]
  );

  const flushQueue = useCallback(async () => {
    const items = readQueue();
    if (!items.length) return;
    const remaining: { token: string; at: number }[] = [];
    for (const item of items) {
      const { settled } = await postCheckIn(item.token);
      if (!settled) remaining.push(item);
    }
    writeQueue(remaining);
    loadMetrics();
  }, [readQueue, postCheckIn, writeQueue, loadMetrics]);

  useEffect(() => {
    setQueueCount(readQueue().length);
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    loadMetrics();

    const goOnline = () => {
      setOnline(true);
      flushQueue();
    };
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [readQueue, loadMetrics, flushQueue]);

  const handleToken = useCallback(
    async (value: string) => {
      const clean = value.trim();
      if (!clean || busyRef.current) return;
      busyRef.current = true;
      setScanning(true);
      setPaused(true);

      // Offline: queue for later instead of losing the scan.
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        const items = readQueue();
        items.push({ token: clean, at: Date.now() });
        writeQueue(items);
        setResult({ status: "queued_offline" });
        feedback("warn");
        setScanning(false);
        window.setTimeout(() => {
          setResult(null);
          setPaused(false);
          busyRef.current = false;
        }, 2600);
        return;
      }

      const { settled, data } = await postCheckIn(clean);
      setScanning(false);

      if (!settled) {
        // Network failed mid-request — queue it.
        const items = readQueue();
        items.push({ token: clean, at: Date.now() });
        writeQueue(items);
        setResult({ status: "queued_offline" });
        feedback("warn");
      } else if (data) {
        setResult(data);
        feedback(SUCCESS_STATUSES.has(data.status) ? "success" : WARN_STATUSES.has(data.status) ? "warn" : "deny");
        loadMetrics();
      }

      window.setTimeout(
        () => {
          setResult(null);
          setPaused(false);
          busyRef.current = false;
        },
        settled && data && SUCCESS_STATUSES.has(data.status) ? 2600 : 3600
      );
    },
    [postCheckIn, readQueue, writeQueue, loadMetrics]
  );

  const submitManual = (event: React.FormEvent) => {
    event.preventDefault();
    const value = manualToken.trim();
    if (!value) return;
    setManualToken("");
    handleToken(value);
  };

  const isSuccess = result && SUCCESS_STATUSES.has(result.status);
  const isWarn = result && WARN_STATUSES.has(result.status);
  const isQueued = result?.status === "queued_offline";
  const isDeny = result && !isSuccess && !isWarn && !isQueued;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <AdminCard className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-semibold text-slate-950">Check-in scanner</h3>
            <p className="mt-1 text-sm text-slate-500">Point the camera at an attendee&apos;s QR pass. Validated against this event only.</p>
          </div>
          {!online ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
              <WifiOff size={13} />
              Offline
            </span>
          ) : null}
        </div>

        <div className="mt-4">
          <QrScanner onDecode={handleToken} paused={paused} />
        </div>

        {/* Big result banner */}
        {result ? (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              isSuccess
                ? "border-green-300 bg-green-50"
                : isWarn
                ? "border-amber-300 bg-amber-50"
                : isQueued
                ? "border-slate-300 bg-surface-subtle"
                : "border-red-300 bg-red-50"
            }`}
            role="status"
            aria-live="assertive"
          >
            <div className="flex items-center gap-3">
              {isSuccess ? <CheckCircle2 className="text-green-600" size={30} /> : null}
              {isWarn ? <AlertTriangle className="text-amber-600" size={30} /> : null}
              {isQueued ? <WifiOff className="text-slate-500" size={30} /> : null}
              {isDeny ? <XCircle className="text-red-600" size={30} /> : null}
              <div className="min-w-0">
                <p
                  className={`text-lg font-semibold ${
                    isSuccess ? "text-green-800" : isWarn ? "text-amber-900" : isQueued ? "text-slate-800" : "text-red-800"
                  }`}
                >
                  {isSuccess
                    ? "Checked in"
                    : isWarn
                    ? "Already checked in"
                    : isQueued
                    ? "Saved offline"
                    : (result.status || "denied").replaceAll("_", " ")}
                </p>
                {result.attendee ? (
                  <p className="truncate text-sm font-medium text-slate-700">
                    {result.attendee.firstName} {result.attendee.lastName}
                    {result.attendee.company ? ` / ${result.attendee.company}` : ""}
                  </p>
                ) : (
                  <p className="text-sm text-slate-600">
                    {isQueued ? "Will sync automatically when back online." : result.error || "This pass needs attention."}
                  </p>
                )}
              </div>
            </div>
            {result.attendee && (isSuccess || isWarn) ? (
              <div className="mt-3 rounded-lg bg-white px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Electronic tag</p>
                <p className="mt-1 text-2xl font-semibold text-slate-950">{result.tagGuidance || result.attendee.tagCode || "No tag assigned"}</p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Manual fallback */}
        <form onSubmit={submitManual} className="mt-4 border-t border-slate-200 pt-4">
          <FieldLabel label="Manual entry (camera fallback)">
            <div className="flex gap-2">
              <input
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                placeholder="Paste or type QR token"
                className={inputClass}
              />
              <LoadingButton loading={scanning} disabled={!manualToken.trim()} className="shrink-0 bg-slate-950 text-white">
                <KeyRound size={15} />
                Check in
              </LoadingButton>
            </div>
          </FieldLabel>
        </form>
      </AdminCard>

      <section className="space-y-5">
        {queueCount > 0 ? (
          <AdminCard className="border-amber-200 p-4">
            <div className="flex items-center gap-2">
              <WifiOff size={18} className="text-amber-600" />
              <h3 className="font-semibold text-slate-950">{queueCount} queued offline</h3>
            </div>
            <p className="mt-2 text-sm text-slate-600">These scans are saved locally and will sync automatically when the connection returns.</p>
            <button
              onClick={flushQueue}
              disabled={!online}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              Sync now
            </button>
          </AdminCard>
        ) : null}

        <AdminCard className="p-4">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-green-700" />
            <h3 className="font-semibold text-slate-950">This event status</h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              ["Checked in", metrics?.checkedIn ?? 0],
              ["Pending", metrics?.pending ?? 0],
              ["Rate", `${metrics?.checkInRate ?? 0}%`],
              ["Tags available", metrics?.tagsAvailable ?? 0],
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
                <p className="mt-1 text-xs text-slate-500">{attendee.tagCode || "No tag"} / {attendee.checkedInAt ? new Date(attendee.checkedInAt).toLocaleTimeString() : ""}</p>
              </div>
            )) : <EmptyState title="No scans yet" description="Validated attendees for this event will appear here." />}
          </div>
        </AdminCard>
      </section>
    </div>
  );
}
