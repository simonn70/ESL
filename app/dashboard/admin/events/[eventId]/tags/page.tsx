"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Link2, Radio, RefreshCw, Unlink } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminCard, AdminNotice, EmptyState, FieldLabel, LoadingButton, inputClass } from "@/components/dashboard/admin/AdminPrimitives";

const syncTone: Record<string, string> = {
  synced: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  pending: "bg-amber-50 text-amber-800",
  not_synced: "bg-slate-100 text-slate-600",
};

export default function EventTagsPage({ params }: { params: { eventId: string } }) {
  const { token } = useAdminStore();
  const [tags, setTags] = useState<any[]>([]);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [assignment, setAssignment] = useState({ tagId: "", attendeeId: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);

  const load = async () => {
    if (!token) return;
    const [tagResponse, attendeeResponse] = await Promise.all([
      fetch(`/api/stempass/tags?eventId=${params.eventId}`, { headers }),
      fetch(`/api/stempass/attendees?eventId=${params.eventId}`, { headers }),
    ]);
    const tagData = await tagResponse.json();
    const attendeeData = await attendeeResponse.json();
    if (tagResponse.ok) {
      setTags(tagData.tags || []);
      if (tagData.providerError) setError(`Minew inventory unavailable: ${tagData.providerError}`);
    } else setError(tagData.error || "Could not load tags");
    if (attendeeResponse.ok) {
      setAttendees(attendeeData.attendees || []);
    } else {
      setError(attendeeData.error || "Could not load attendees for this event");
    }
  };

  useEffect(() => { load(); }, [token, params.eventId]);
  const clear = () => { setError(""); setMessage(""); };

  const assign = async () => {
    clear(); setBusy("assign");
    const response = await fetch("/api/stempass/tags/assign", {
      method: "POST",
      headers: { ...headers, "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({ ...assignment, eventId: params.eventId }),
    });
    const data = await response.json(); setBusy("");
    if (!response.ok) return setError(data.error || "Could not assign tag");
    setMessage(data.delivered ? "Tag assigned and updated successfully." : "Tag assigned. Configure/enable the tag API to deliver its payload.");
    setAssignment({ tagId: "", attendeeId: "" }); load();
  };

  const act = async (tagId: string, action: "sync" | "release") => {
    clear(); setBusy(`${tagId}-${action}`);
    const response = await fetch(action === "sync" ? `/api/stempass/tags/${tagId}/sync` : `/api/stempass/tags/${tagId}`, {
      method: action === "sync" ? "POST" : "DELETE", headers,
    });
    const data = await response.json(); setBusy("");
    if (!response.ok) return setError(data.error || `Could not ${action} tag`);
    setMessage(action === "sync" ? (data.delivered ? "Latest attendee data sent to the tag." : "Payload prepared, but no enabled endpoint accepted it.") : "Tag released back to inventory.");
    load();
  };

  const available = tags.filter((tag) => tag.status === "available");
  const assigned = tags.filter((tag) => tag.status === "assigned");
  const assignedAttendeeIds = new Set(
    tags
      .map((tag) => typeof tag.attendeeId === "object" ? tag.attendeeId?._id : tag.attendeeId)
      .filter(Boolean)
      .map(String)
  );
  const untagged = attendees.filter((attendee) => !assignedAttendeeIds.has(String(attendee._id)));

  return (
    <div className="space-y-5">
      <AdminCard className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-950">Electronic tag operations</h3>
            <p className="mt-1 text-sm text-slate-500">Assign 7.5-inch double-sided Minew tags to attendees and publish both display sides.</p>
          </div>
          <div className="flex gap-2 text-sm">
            <span className="rounded-lg bg-green-50 px-3 py-2 font-semibold text-green-700">{available.length} available</span>
            <span className="rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-700">{assigned.length} assigned</span>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {error ? <AdminNotice type="error" title="Tag action failed" message={error} /> : null}
          {message ? <AdminNotice type="success" title="Tag workflow updated" message={message} /> : null}
        </div>
      </AdminCard>

      <section>
        <AdminCard className="p-4">
          <div className="flex items-center gap-2"><Link2 size={18} /><h3 className="font-semibold">Assign and publish</h3></div>
          <div className="mt-4 grid gap-3">
            <FieldLabel label="Available 7.5-inch tag"><select value={assignment.tagId} onChange={(e) => setAssignment({ ...assignment, tagId: e.target.value })} className={inputClass}><option value="">Select tag</option>{available.map((tag) => <option key={tag._id} value={tag._id}>{tag.code} {tag.label ? `— ${tag.label}` : ""}</option>)}</select></FieldLabel>
            <FieldLabel label={`Attendee (${untagged.length} available)`}><select value={assignment.attendeeId} onChange={(e) => setAssignment({ ...assignment, attendeeId: e.target.value })} className={inputClass}><option value="">{untagged.length ? "Select attendee" : "No unassigned attendees"}</option>{untagged.map((attendee) => <option key={attendee._id} value={attendee._id}>{attendee.firstName} {attendee.lastName}{attendee.team ? ` — ${attendee.team}` : ""}</option>)}</select></FieldLabel>
            <p className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-3 text-sm text-blue-800">The attendee’s registered team and the event’s structured outline and instructions will be published automatically.</p>
            <LoadingButton loading={busy === "assign"} disabled={!assignment.tagId || !assignment.attendeeId} onClick={assign} className="bg-brand text-white">Assign tag and publish data</LoadingButton>
          </div>
        </AdminCard>
      </section>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3"><h3 className="font-semibold">Tag inventory</h3><p className="mt-1 text-sm text-slate-500">A live view of availability, assignment, and device synchronization.</p></div>
        {tags.length ? <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-surface-subtle text-slate-500"><tr><th className="px-4 py-3">Tag</th><th className="px-4 py-3">Assignment</th><th className="px-4 py-3">Team</th><th className="px-4 py-3">Sync</th><th className="px-4 py-3">Actions</th></tr></thead>
          <tbody>{tags.map((tag) => <tr key={tag._id} className="border-t border-slate-100">
            <td className="px-4 py-3"><div className="flex items-center gap-2"><Radio size={16} /><div><p className="font-semibold text-slate-950">{tag.code}</p><p className="text-xs text-slate-500">{tag.label || tag.externalId || "Electronic tag"}</p></div></div></td>
            <td className="px-4 py-3">{tag.attendeeId ? <><p className="font-medium">{tag.attendeeId.firstName} {tag.attendeeId.lastName}</p><p className="text-xs text-slate-500">{tag.attendeeId.email}</p></> : tag.displayMode === "event" ? <><p className="font-medium">Event programme</p><p className="text-xs text-slate-500">{tag.eventId?.name || "Event display"}</p></> : <span className="text-slate-500">Available</span>}</td>
            <td className="px-4 py-3">{tag.attendeeId?.team || "—"}</td>
            <td className="px-4 py-3"><span className={`rounded-md px-2 py-1 text-xs font-semibold ${syncTone[tag.syncStatus] || syncTone.not_synced}`}>{String(tag.syncStatus || "not_synced").replace("_", " ")}</span>{tag.lastSyncError ? <p className="mt-1 max-w-xs text-xs text-red-600">{tag.lastSyncError}</p> : null}</td>
            <td className="px-4 py-3"><div className="flex gap-2">{tag.status === "assigned" ? <><LoadingButton loading={busy === `${tag._id}-sync`} onClick={() => act(tag._id, "sync")} className="border border-slate-200 bg-white"><RefreshCw size={14} />Sync</LoadingButton><LoadingButton loading={busy === `${tag._id}-release`} onClick={() => act(tag._id, "release")} className="border border-slate-200 bg-white"><Unlink size={14} />Release</LoadingButton></> : null}</div></td>
          </tr>)}</tbody>
        </table></div> : <div className="p-4"><EmptyState title="No compatible Minew tags found" description="StemPass is configured for imported 7.5-inch double-sided tags only." /></div>}
      </AdminCard>
    </div>
  );
}
