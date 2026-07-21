"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2, MapPin } from "lucide-react";

type EventInfo = {
  name: string;
  venue: string;
  startDateTime: string;
};

export default function RegisterPage({ params }: { params: { eventId: string } }) {
  const router = useRouter();
  const [event, setEvent] = useState<EventInfo | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", company: "", team: "" });

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/stempass/register/${params.eventId}`);
      const data = await response.json();
      setLoading(false);
      if (!response.ok) {
        setError(data.error || "This registration link is not valid.");
        return;
      }
      setEvent(data.event);
      setOpen(data.registrationOpen);
    };
    load();
  }, [params.eventId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const response = await fetch(`/api/stempass/register/${params.eventId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setSubmitting(false);
    if (!response.ok) {
      setError(data.error || "Could not complete registration.");
      return;
    }
    router.push(`/pass/${encodeURIComponent(data.qrToken)}`);
  };

  const inputCls =
    "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-brand focus:ring-2 focus:ring-brand-tint";

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white">SP</div>
          <span className="text-lg font-semibold text-slate-950">StemPass</span>
        </div>

        <div className="glass-panel p-6">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
              <Loader2 className="animate-spin" size={18} /> Loading...
            </div>
          ) : error && !event ? (
            <div className="py-6 text-center">
              <p className="font-semibold text-slate-950">Registration unavailable</p>
              <p className="mt-1 text-sm text-slate-500">{error}</p>
            </div>
          ) : event ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-600">Register</p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-950">{event.name}</h1>
              <div className="mt-3 space-y-1.5 text-sm text-slate-500">
                <p className="flex items-center gap-2"><MapPin size={15} />{event.venue}</p>
                <p className="flex items-center gap-2"><CalendarDays size={15} />{new Date(event.startDateTime).toLocaleString()}</p>
              </div>

              {!open ? (
                <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                  Registration is currently closed for this event.
                </div>
              ) : (
                <form onSubmit={submit} className="mt-5 space-y-3">
                  {error ? (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
                  ) : null}
                  <div className="grid grid-cols-2 gap-3">
                    <input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="First name" className={inputCls} />
                    <input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Last name" className={inputCls} />
                  </div>
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className={inputCls} />
                  <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company (optional)" className={inputCls} />
                  <input required value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} placeholder="Team / group" className={inputCls} />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="animate-spin" size={16} /> : null}
                    Get my pass
                  </button>
                </form>
              )}
            </>
          ) : null}
        </div>
        <p className="mt-5 text-center text-xs text-slate-400">Powered by StemPass</p>
      </div>
    </div>
  );
}
