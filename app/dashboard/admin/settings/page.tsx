"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, FieldLabel, LoadingButton, inputClass } from "@/components/dashboard/admin/AdminPrimitives";

export default function SettingsPage() {
  const { token } = useAdminStore();
  const [settings, setSettings] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);

  const loadSettings = async () => {
    if (!token) return;
    const response = await fetch("/api/stempass/settings", { headers });
    const data = await response.json();
    if (response.ok) setSettings(data.settings);
    else setError(data.error || "Could not load settings");
  };

  useEffect(() => {
    loadSettings();
  }, [token]);

  const save = async () => {
    setError("");
    setMessage("");
    setSaving(true);
    const response = await fetch("/api/stempass/settings", {
      method: "PATCH",
      headers,
      body: JSON.stringify(settings),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) setError(data.error || "Could not save settings");
    else {
      setSettings(data.settings);
      setMessage("Settings saved. New events and check-in rules will use these defaults.");
    }
  };

  const update = (path: string[], value: any) => {
    setSettings((current: any) => {
      const next = { ...current };
      let cursor = next;
      path.slice(0, -1).forEach((key) => {
        cursor[key] = { ...(cursor[key] || {}) };
        cursor = cursor[key];
      });
      cursor[path[path.length - 1]] = value;
      return next;
    });
  };

  if (!settings) {
    return <EmptyState title="Loading settings" description="Preparing workspace preferences..." />;
  }

  return (
    <div className="space-y-5">
      <AdminCard className="p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Configuration</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">Workspace defaults</h2>
            <p className="mt-1 text-sm text-slate-500">Keep the event team aligned with predictable venue, QR, check-in, and notification rules.</p>
          </div>
          <LoadingButton loading={saving} onClick={save} className="bg-slate-950 text-white">
            <Save size={16} />
            Save changes
          </LoadingButton>
        </div>
        <div className="mt-4 space-y-2">
          {error ? <AdminNotice type="error" title="Could not save" message={error} /> : null}
          {message ? <AdminNotice type="success" title="Saved" message={message} /> : null}
        </div>
      </AdminCard>

      <div className="grid gap-5 xl:grid-cols-2">
        <AdminCard className="p-4">
          <h3 className="font-semibold text-slate-950">Venue defaults</h3>
          <p className="mt-1 text-sm text-slate-500">Used when a new event is created.</p>
          <div className="mt-4 grid gap-3">
            <FieldLabel label="Venue name">
              <input value={settings.venueDefaults?.venueName || ""} onChange={(e) => update(["venueDefaults", "venueName"], e.target.value)} placeholder="Accra Summit Hall" className={inputClass} />
            </FieldLabel>
            <FieldLabel label="Default capacity">
              <input type="number" value={settings.venueDefaults?.defaultCapacity || 0} onChange={(e) => update(["venueDefaults", "defaultCapacity"], Number(e.target.value))} className={inputClass} />
            </FieldLabel>
          </div>
        </AdminCard>

        <AdminCard className="p-4">
          <h3 className="font-semibold text-slate-950">QR and check-in</h3>
          <p className="mt-1 text-sm text-slate-500">Controls how passes behave at the door.</p>
          <div className="mt-4 grid gap-3">
            <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-surface-subtle px-3 py-3 text-sm font-medium text-slate-700">
              QR tokens expire
              <input type="checkbox" checked={Boolean(settings.qrExpiry?.enabled)} onChange={(e) => update(["qrExpiry", "enabled"], e.target.checked)} />
            </label>
            <FieldLabel label="Expiry hours">
              <input type="number" value={settings.qrExpiry?.hours || 72} onChange={(e) => update(["qrExpiry", "hours"], Number(e.target.value))} className={inputClass} />
            </FieldLabel>
            <FieldLabel label="Early check-in window">
              <input type="number" value={settings.checkInPolicies?.earlyCheckInMinutes || 0} onChange={(e) => update(["checkInPolicies", "earlyCheckInMinutes"], Number(e.target.value))} className={inputClass} />
            </FieldLabel>
          </div>
        </AdminCard>

        <AdminCard className="p-4">
          <h3 className="font-semibold text-slate-950">Seats and branding</h3>
          <p className="mt-1 text-sm text-slate-500">Set how seats are assigned and how the workspace identifies itself.</p>
          <div className="mt-4 grid gap-3">
            <FieldLabel label="Seat assignment mode">
              <select value={settings.seatAssignmentMode || "hybrid"} onChange={(e) => update(["seatAssignmentMode"], e.target.value)} className={inputClass}>
                <option value="manual">Manual</option>
                <option value="auto">Auto</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </FieldLabel>
            <FieldLabel label="Brand name">
              <input value={settings.branding?.brandName || "StemPass"} onChange={(e) => update(["branding", "brandName"], e.target.value)} className={inputClass} />
            </FieldLabel>
            <FieldLabel label="Primary color">
              <input value={settings.branding?.primaryColor || "#6f5df6"} onChange={(e) => update(["branding", "primaryColor"], e.target.value)} className={inputClass} />
            </FieldLabel>
          </div>
        </AdminCard>

        <AdminCard className="p-4">
          <h3 className="font-semibold text-slate-950">Notifications</h3>
          <p className="mt-1 text-sm text-slate-500">Choose which operational signals should be surfaced.</p>
          <div className="mt-4 space-y-3">
            {[
              ["inAppAlerts", "In-app alerts"],
              ["emailPasses", "Email passes"],
              ["duplicateScanAlerts", "Duplicate scan alerts"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between rounded-lg border border-slate-200 bg-surface-subtle px-3 py-3 text-sm font-medium text-slate-700">
                {label}
                <input type="checkbox" checked={Boolean(settings.notificationRules?.[key])} onChange={(e) => update(["notificationRules", key], e.target.checked)} />
              </label>
            ))}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
