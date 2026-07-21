"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, LoadingButton } from "@/components/dashboard/admin/AdminPrimitives";

const REPORTS = [
  { key: "attendance", label: "Attendance" },
  { key: "no-shows", label: "No-shows" },
  { key: "tag-assignments", label: "Tag assignments" },
  { key: "check-in-timeline", label: "Check-in timeline" },
];

const formatCell = (value: unknown) => {
  if (value === null || value === undefined || value === "") return "—";
  const raw = String(value);
  // Render ISO dates more readably.
  if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) {
    const date = new Date(raw);
    if (!Number.isNaN(date.valueOf())) return date.toLocaleString();
  }
  return raw;
};

export default function EventReportsPage({ params }: { params: { eventId: string } }) {
  const { token } = useAdminStore();
  const eventId = params.eventId;
  const [type, setType] = useState("attendance");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    const response = await fetch(`/api/stempass/reports/export?eventId=${eventId}&type=${type}&format=json`, { headers });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) {
      setError(data.error || "Could not load this report");
      setRows([]);
      return;
    }
    setRows(data.rows || []);
  }, [token, eventId, type, headers]);

  useEffect(() => {
    load();
  }, [load]);

  const downloadCsv = async () => {
    setDownloading(true);
    const response = await fetch(`/api/stempass/reports/export?eventId=${eventId}&type=${type}`, { headers });
    const text = await response.text();
    const blob = new Blob([text], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `stempass-${type}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    setDownloading(false);
  };

  const columns = rows.length ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-5">
      <AdminCard className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {REPORTS.map((report) => (
              <button
                key={report.key}
                onClick={() => setType(report.key)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  type === report.key ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-700 hover:text-slate-950"
                }`}
              >
                {report.label}
              </button>
            ))}
          </div>
          <LoadingButton loading={downloading} disabled={!rows.length} onClick={downloadCsv} className="bg-slate-950 text-white">
            <Download size={16} />
            Download CSV
          </LoadingButton>
        </div>
      </AdminCard>

      {error ? <AdminNotice type="error" title="Report unavailable" message={error} /> : null}

      <AdminCard className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold capitalize text-slate-950">{type.replace("-", " ")}</h3>
          <span className="text-sm text-slate-500">{loading ? "Loading..." : `${rows.length} rows`}</span>
        </div>

        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-surface-subtle text-left">
                  {columns.map((column) => (
                    <th key={column} className="whitespace-nowrap px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                      {column.replace(/([A-Z])/g, " $1")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, index) => (
                  <tr key={index} className="hover:bg-surface-subtle">
                    {columns.map((column) => (
                      <td key={column} className="whitespace-nowrap px-4 py-2.5 text-slate-700">
                        {formatCell(row[column])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            <EmptyState title={loading ? "Loading report..." : "No data yet"} description="This report will populate as the event collects attendees and check-ins." />
          </div>
        )}
      </AdminCard>
    </div>
  );
}
