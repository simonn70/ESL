"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Upload, UserPlus } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, FieldLabel, LoadingButton, inputClass, textareaClass } from "@/components/dashboard/admin/AdminPrimitives";

const emptyForm = { eventId: "", firstName: "", lastName: "", email: "", phone: "", company: "", role: "guest" };

export default function AttendeesPage() {
  const { token } = useAdminStore();
  const [events, setEvents] = useState<any[]>([]);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ search: "", eventId: "", status: "" });
  const [csv, setCsv] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [rowBusy, setRowBusy] = useState("");
  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);

  const clearFeedback = () => {
    setError("");
    setMessage("");
  };

  const loadEvents = async () => {
    if (!token) return;
    const response = await fetch("/api/stempass/events", { headers });
    const data = await response.json();
    if (response.ok) {
      setEvents(data.events || []);
      const first = data.events?.[0]?._id || "";
      setFilters((current) => ({ ...current, eventId: current.eventId || first }));
      setForm((current) => ({ ...current, eventId: current.eventId || first }));
    }
  };

  const loadAttendees = async () => {
    if (!token) return;
    setLoading(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => value && params.set(key, value));
    const response = await fetch(`/api/stempass/attendees?${params.toString()}`, { headers });
    const data = await response.json();
    setLoading(false);
    if (response.ok) setAttendees(data.attendees || []);
    else setError(data.error || "Could not load attendees");
  };

  useEffect(() => {
    loadEvents();
  }, [token]);

  useEffect(() => {
    loadAttendees();
  }, [token, filters.eventId, filters.status]);

  const createAttendee = async (event: React.FormEvent) => {
    event.preventDefault();
    clearFeedback();
    setCreating(true);
    const response = await fetch("/api/stempass/attendees", { method: "POST", headers, body: JSON.stringify(form) });
    const data = await response.json();
    setCreating(false);
    if (!response.ok) {
      setError(data.error || "Could not create attendee");
      return;
    }
    setMessage(`Attendee created. QR token: ${data.qrToken}`);
    setForm({ ...emptyForm, eventId: form.eventId });
    loadAttendees();
  };

  const importCsv = async () => {
    clearFeedback();
    setImporting(true);
    const response = await fetch("/api/stempass/attendees/import", {
      method: "POST",
      headers,
      body: JSON.stringify({ eventId: filters.eventId || form.eventId, csv }),
    });
    const data = await response.json();
    setImporting(false);
    if (!response.ok) {
      setError(data.error || "Import failed");
      return;
    }
    setMessage(`Imported ${data.created.length} attendee${data.created.length === 1 ? "" : "s"}. Skipped ${data.skipped.length}.`);
    setCsv("");
    loadAttendees();
  };

  const autoAssign = async (attendeeId: string) => {
    clearFeedback();
    setRowBusy(`${attendeeId}-seat`);
    const response = await fetch("/api/stempass/seats/auto-assign", {
      method: "POST",
      headers,
      body: JSON.stringify({ attendeeId }),
    });
    const data = await response.json();
    setRowBusy("");
    if (!response.ok) setError(data.error || "Could not assign seat");
    else setMessage(`Assigned seat ${data.seat.label}.`);
    loadAttendees();
  };

  const resendPass = async (attendeeId: string) => {
    clearFeedback();
    setRowBusy(`${attendeeId}-pass`);
    const response = await fetch(`/api/stempass/attendees/${attendeeId}/resend-pass`, { method: "POST", headers });
    const data = await response.json();
    setRowBusy("");
    if (!response.ok) setError(data.error || "Could not resend pass");
    else setMessage(data.message);
  };

  return (
    <div className="space-y-5">
      <AdminCard className="p-4">
        <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Guest list</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">Find, add, import, and prepare attendees</h2>
            <p className="mt-1 text-sm text-slate-500">Start by choosing an event, then manage the guest list from one table.</p>
          </div>
          <div className="grid gap-2 md:grid-cols-[220px_160px_minmax(220px,1fr)_auto]">
            <select value={filters.eventId} onChange={(e) => setFilters({ ...filters, eventId: e.target.value })} className={inputClass}>
              {events.map((event) => <option key={event._id} value={event._id}>{event.name}</option>)}
            </select>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className={inputClass}>
              <option value="">All statuses</option>
              <option value="registered">Registered</option>
              <option value="pending">Pending</option>
              <option value="checked_in">Checked in</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No show</option>
            </select>
            <input value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Search name, email, company..." className={inputClass} />
            <LoadingButton loading={loading} onClick={loadAttendees} className="bg-slate-950 text-white">
              <Search size={16} />
              Search
            </LoadingButton>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {error ? <AdminNotice type="error" title="Something needs attention" message={error} /> : null}
          {message ? <AdminNotice type="success" title="Done" message={message} /> : null}
        </div>
      </AdminCard>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <AdminCard className="p-4">
          <div className="flex items-center gap-2">
            <UserPlus size={18} className="text-slate-700" />
            <h3 className="font-semibold text-slate-950">Add one attendee</h3>
          </div>
          <form onSubmit={createAttendee} className="mt-4 grid gap-3 md:grid-cols-2">
            <FieldLabel label="Event">
              <select value={form.eventId} onChange={(e) => setForm({ ...form, eventId: e.target.value })} className={inputClass}>
                {events.map((event) => <option key={event._id} value={event._id}>{event.name}</option>)}
              </select>
            </FieldLabel>
            <FieldLabel label="Role">
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
                <option value="guest">Guest</option>
                <option value="vip">VIP</option>
                <option value="speaker">Speaker</option>
              </select>
            </FieldLabel>
            <FieldLabel label="First name"><input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Last name"><input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Email"><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Phone"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Company"><input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={inputClass} /></FieldLabel>
            <div className="flex items-end">
              <LoadingButton loading={creating} className="w-full bg-slate-950 text-white">
                Create attendee
              </LoadingButton>
            </div>
          </form>
        </AdminCard>

        <AdminCard className="p-4">
          <div className="flex items-center gap-2">
            <Upload size={18} className="text-slate-700" />
            <h3 className="font-semibold text-slate-950">Import CSV</h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-500">Use headers: firstName,lastName,email,phone,company,role</p>
          <textarea value={csv} onChange={(e) => setCsv(e.target.value)} className={`${textareaClass} mt-3 h-40`} placeholder="firstName,lastName,email,phone,company,role" />
          <LoadingButton loading={importing} onClick={importCsv} disabled={!csv.trim()} className="mt-3 w-full bg-slate-950 text-white">
            Import attendees
          </LoadingButton>
        </AdminCard>
      </section>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-slate-950">Attendees</h3>
          <p className="mt-1 text-sm text-slate-500">{attendees.length} record{attendees.length === 1 ? "" : "s"} in this view.</p>
        </div>
        {attendees.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#f8fafc]">
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-4 py-3 font-medium">Attendee</th>
                  <th className="px-4 py-3 font-medium">Company</th>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">Seat</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {attendees.map((attendee) => (
                  <tr key={attendee._id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-950">{attendee.firstName} {attendee.lastName}</p>
                      <p className="text-xs text-slate-500">{attendee.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{attendee.company || "-"}</td>
                    <td className="px-4 py-3 text-slate-600">{attendee.eventId?.name || "-"}</td>
                    <td className="px-4 py-3"><span className="rounded-md bg-[#e8f1ff] px-2 py-1 text-xs font-semibold text-[#2058c7]">{attendee.seatLabel || "Unassigned"}</span></td>
                    <td className="px-4 py-3"><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold capitalize text-slate-700">{attendee.status?.replace("_", " ")}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <LoadingButton loading={rowBusy === `${attendee._id}-seat`} onClick={() => autoAssign(attendee._id)} className="border border-slate-200 bg-white text-slate-700">Auto-seat</LoadingButton>
                        <LoadingButton loading={rowBusy === `${attendee._id}-pass`} onClick={() => resendPass(attendee._id)} className="border border-slate-200 bg-white text-slate-700">Resend</LoadingButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4">
            <EmptyState title="No attendees found" description="Add one attendee or import a CSV list to begin preparing QR passes and seat assignments." />
          </div>
        )}
      </AdminCard>
    </div>
  );
}
