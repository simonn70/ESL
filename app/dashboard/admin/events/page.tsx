"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarPlus, CheckCircle2, Clock, Edit3, Radio, RefreshCw } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, FieldLabel, LoadingButton, inputClass, textareaClass } from "@/components/dashboard/admin/AdminPrimitives";

const emptyForm = {
  name: "",
  venue: "",
  description: "",
  startDateTime: "",
  endDateTime: "",
  capacity: 100,
};

const statusTone: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  scheduled: "bg-[#e8f1ff] text-[#2058c7] border-[#c9dcff]",
  live: "bg-green-50 text-green-700 border-green-200",
  closed: "bg-amber-50 text-amber-800 border-amber-200",
  archived: "bg-red-50 text-red-700 border-red-200",
};

export default function EventsPage() {
  const { token } = useAdminStore();
  const [events, setEvents] = useState<any[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusBusy, setStatusBusy] = useState("");
  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);

  const loadEvents = async () => {
    if (!token) return;
    setLoading(true);
    const response = await fetch("/api/stempass/events", { headers });
    const data = await response.json();
    setLoading(false);
    if (response.ok) setEvents(data.events || []);
    else setError(data.error || "Could not load events");
  };

  useEffect(() => {
    loadEvents();
  }, [token]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    const url = editingId ? `/api/stempass/events/${editingId}` : "/api/stempass/events";
    const response = await fetch(url, {
      method: editingId ? "PATCH" : "POST",
      headers,
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) {
      setError(data.error || "Could not save event");
      return;
    }
    setMessage(editingId ? "Event updated successfully." : "Event created successfully.");
    setForm(emptyForm);
    setEditingId("");
    loadEvents();
  };

  const setStatus = async (id: string, status: string) => {
    setError("");
    setMessage("");
    setStatusBusy(`${id}-${status}`);
    const response = await fetch(`/api/stempass/events/${id}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    setStatusBusy("");
    if (!response.ok) setError(data.error || "Could not update status");
    else setMessage(`Event moved to ${status}.`);
    loadEvents();
  };

  const edit = (event: any) => {
    setEditingId(event._id);
    setForm({
      name: event.name,
      venue: event.venue,
      description: event.description || "",
      startDateTime: event.startDateTime?.slice(0, 16) || "",
      endDateTime: event.endDateTime?.slice(0, 16) || "",
      capacity: event.capacity,
    });
  };

  const counts = {
    draft: events.filter((event) => event.status === "draft").length,
    scheduled: events.filter((event) => event.status === "scheduled").length,
    live: events.filter((event) => event.status === "live").length,
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
      <AdminCard className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              {editingId ? "Editing event" : "New event"}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-950">
              {editingId ? "Update event details" : "Create an event"}
            </h2>
          </div>
          <button onClick={loadEvents} className="rounded-lg border border-slate-200 p-2 text-slate-600">
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {error ? <AdminNotice type="error" title="Action failed" message={error} /> : null}
          {message ? <AdminNotice type="success" title="Done" message={message} /> : null}
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3">
          <FieldLabel label="Event name">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="StemPass Product Launch" className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Venue">
            <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Accra Summit Hall" className={inputClass} />
          </FieldLabel>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            <FieldLabel label="Start">
              <input type="datetime-local" value={form.startDateTime} onChange={(e) => setForm({ ...form, startDateTime: e.target.value })} className={inputClass} />
            </FieldLabel>
            <FieldLabel label="End">
              <input type="datetime-local" value={form.endDateTime} onChange={(e) => setForm({ ...form, endDateTime: e.target.value })} className={inputClass} />
            </FieldLabel>
          </div>
          <FieldLabel label="Capacity">
            <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className={inputClass} />
          </FieldLabel>
          <FieldLabel label="Notes">
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Internal description" className={`${textareaClass} h-24`} />
          </FieldLabel>
          <div className="flex gap-2">
            <LoadingButton loading={saving} className="flex-1 bg-slate-950 text-white">
              <CalendarPlus size={16} />
              {editingId ? "Save changes" : "Create event"}
            </LoadingButton>
            {editingId ? (
              <button type="button" onClick={() => { setEditingId(""); setForm(emptyForm); }} className="h-11 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700">
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </AdminCard>

      <div className="space-y-5">
        <section className="grid gap-3 md:grid-cols-3">
          {[
            ["Draft", counts.draft, Edit3],
            ["Scheduled", counts.scheduled, Clock],
            ["Live", counts.live, Radio],
          ].map(([label, value, Icon]: any) => (
            <AdminCard key={label} className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
                <Icon size={17} className="text-slate-500" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
            </AdminCard>
          ))}
        </section>

        <AdminCard className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div>
              <h3 className="font-semibold text-slate-950">Event pipeline</h3>
              <p className="mt-1 text-sm text-slate-500">Move each event forward only when the team is ready.</p>
            </div>
            {loading ? <span className="text-sm text-slate-500">Refreshing...</span> : null}
          </div>

          <div className="divide-y divide-slate-100">
            {events.map((event) => (
              <article key={event._id} className="grid gap-4 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="truncate text-base font-semibold text-slate-950">{event.name}</h4>
                    <span className={`rounded-md border px-2 py-1 text-xs font-semibold capitalize ${statusTone[event.status] || statusTone.draft}`}>
                      {event.status}
                    </span>
                  </div>
                  <div className="mt-2 grid gap-2 text-sm text-slate-600 md:grid-cols-3">
                    <span className="truncate">{event.venue}</span>
                    <span>{new Date(event.startDateTime).toLocaleString()}</span>
                    <span>{event.capacity} capacity</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <Link href={`/dashboard/admin/events/${event._id}`} className="rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white">Open workspace</Link>
                  <button onClick={() => edit(event)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">Edit</button>
                  {event.status === "draft" ? <LoadingButton loading={statusBusy === `${event._id}-scheduled`} onClick={() => setStatus(event._id, "scheduled")} className="bg-[#e8f1ff] text-[#2058c7]">Schedule</LoadingButton> : null}
                  {event.status === "scheduled" ? <LoadingButton loading={statusBusy === `${event._id}-live`} onClick={() => setStatus(event._id, "live")} className="bg-green-600 text-white"><CheckCircle2 size={15} />Go live</LoadingButton> : null}
                  {event.status === "live" ? <LoadingButton loading={statusBusy === `${event._id}-closed`} onClick={() => setStatus(event._id, "closed")} className="bg-amber-100 text-amber-800">Close</LoadingButton> : null}
                  {event.status !== "archived" ? <LoadingButton loading={statusBusy === `${event._id}-archived`} onClick={() => setStatus(event._id, "archived")} className="bg-red-50 text-red-600">Archive</LoadingButton> : null}
                </div>
              </article>
            ))}
            {!events.length && !loading ? (
              <div className="p-4">
                <EmptyState title="No events yet" description="Create your first event, then add guests, seats, and check-in rules." />
              </div>
            ) : null}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
