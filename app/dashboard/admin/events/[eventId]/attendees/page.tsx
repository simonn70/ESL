"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Upload, UserPlus } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, FieldLabel, LoadingButton, inputClass, textareaClass } from "@/components/dashboard/admin/AdminPrimitives";

const emptyForm = { firstName: "", lastName: "", email: "", phone: "", company: "", role: "guest" };

export default function EventAttendeesPage({ params }: { params: { eventId: string } }) {
  const { token } = useAdminStore();
  const [attendees, setAttendees] = useState<any[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ search: "", status: "" });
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

  const loadAttendees = async () => {
    if (!token) return;
    setLoading(true);
    const query = new URLSearchParams({ eventId: params.eventId });
    if (filters.search) query.set("search", filters.search);
    if (filters.status) query.set("status", filters.status);
    const response = await fetch(`/api/stempass/attendees?${query.toString()}`, { headers });
    const data = await response.json();
    setLoading(false);
    if (response.ok) setAttendees(data.attendees || []);
    else setError(data.error || "Could not load attendees");
  };

  useEffect(() => {
    loadAttendees();
  }, [token, params.eventId, filters.status]);

  const createAttendee = async (event: React.FormEvent) => {
    event.preventDefault();
    clearFeedback();
    setCreating(true);
    const response = await fetch("/api/stempass/attendees", {
      method: "POST",
      headers,
      body: JSON.stringify({ ...form, eventId: params.eventId }),
    });
    const data = await response.json();
    setCreating(false);
    if (!response.ok) {
      setError(data.error || "Could not create attendee");
      return;
    }
    setMessage(`Attendee created. QR token: ${data.qrToken}`);
    setForm(emptyForm);
    loadAttendees();
  };

  const importCsv = async () => {
    clearFeedback();
    setImporting(true);
    const response = await fetch("/api/stempass/attendees/import", {
      method: "POST",
      headers,
      body: JSON.stringify({ eventId: params.eventId, csv }),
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
            <h3 className="font-semibold text-slate-950">Attendees for this event</h3>
            <p className="mt-1 text-sm text-slate-500">Every guest action here is scoped to this event only.</p>
          </div>
          <div className="grid gap-2 md:grid-cols-[180px_minmax(220px,1fr)_auto]">
            <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })} className={inputClass}>
              <option value="">All statuses</option>
              <option value="registered">Registered</option>
              <option value="pending">Pending</option>
              <option value="checked_in">Checked in</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No show</option>
            </select>
            <input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Search this event..." className={inputClass} />
            <LoadingButton loading={loading} onClick={loadAttendees} className="bg-slate-950 text-white">
              <Search size={16} />
              Search
            </LoadingButton>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {error ? <AdminNotice type="error" title="Attendee action failed" message={error} /> : null}
          {message ? <AdminNotice type="success" title="Done" message={message} /> : null}
        </div>
      </AdminCard>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <AdminCard className="p-4">
          <div className="flex items-center gap-2">
            <UserPlus size={18} />
            <h3 className="font-semibold text-slate-950">Add attendee</h3>
          </div>
          <form onSubmit={createAttendee} className="mt-4 grid gap-3 md:grid-cols-2">
            <FieldLabel label="First name"><input value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Last name"><input value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Email"><input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Phone"><input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Company"><input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} className={inputClass} /></FieldLabel>
            <FieldLabel label="Role">
              <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} className={inputClass}>
                <option value="guest">Guest</option>
                <option value="vip">VIP</option>
                <option value="speaker">Speaker</option>
              </select>
            </FieldLabel>
            <div className="md:col-span-2">
              <LoadingButton loading={creating} className="w-full bg-slate-950 text-white">Create attendee</LoadingButton>
            </div>
          </form>
        </AdminCard>

        <AdminCard className="p-4">
          <div className="flex items-center gap-2">
            <Upload size={18} />
            <h3 className="font-semibold text-slate-950">Import list</h3>
          </div>
          <p className="mt-2 text-sm text-slate-500">Headers: firstName,lastName,email,phone,company,role</p>
          <textarea value={csv} onChange={(event) => setCsv(event.target.value)} className={`${textareaClass} mt-3 h-40`} />
          <LoadingButton loading={importing} onClick={importCsv} disabled={!csv.trim()} className="mt-3 w-full bg-slate-950 text-white">Import CSV</LoadingButton>
        </AdminCard>
      </section>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-slate-950">Guest records</h3>
          <p className="mt-1 text-sm text-slate-500">{attendees.length} record{attendees.length === 1 ? "" : "s"} for this event.</p>
        </div>
        {attendees.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-surface-subtle">
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-4 py-3 font-medium">Attendee</th>
                  <th className="px-4 py-3 font-medium">Company</th>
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
                    <td className="px-4 py-3"><span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">{attendee.seatLabel || "Unassigned"}</span></td>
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
        ) : <div className="p-4"><EmptyState title="No attendees for this event" description="Add or import guests here; they will only belong to this event." /></div>}
      </AdminCard>
    </div>
  );
}
