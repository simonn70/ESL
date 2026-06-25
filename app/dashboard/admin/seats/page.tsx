"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Armchair, Grid3X3, Lock, Move, Save, Unlock } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { AdminNotice, LoadingButton, inputClass, textareaClass } from "@/components/dashboard/admin/AdminPrimitives";

type SeatLayout = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
};

type Seat = {
  _id: string;
  section: string;
  row: string;
  number: number;
  label: string;
  type: "standard" | "vip" | "accessibility" | "reserved";
  status: "available" | "assigned" | "blocked";
  attendeeId?: string | null;
  layout?: SeatLayout;
  notes?: string;
};

const defaultLayout = (index: number): SeatLayout => ({
  x: 40 + (index % 8) * 76,
  y: 40 + Math.floor(index / 8) * 68,
  width: 56,
  height: 48,
  rotation: 0,
});

const seatTone = (seat: Seat, selected: boolean) => {
  if (selected) return "border-slate-950 bg-slate-950 text-white shadow-[0_12px_24px_rgba(15,23,42,0.22)]";
  if (seat.status === "assigned") return "border-brand-600 bg-brand-tint text-brand-700";
  if (seat.status === "blocked") return "border-amber-300 bg-amber-50 text-amber-700";
  if (seat.type === "vip") return "border-warning-accent bg-warning-tint text-warning-strong";
  if (seat.type === "accessibility") return "border-info-400 bg-info-wash text-info-text";
  return "border-slate-200 bg-white text-slate-700";
};

export default function SeatsPage() {
  const { token } = useAdminStore();
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [eventId, setEventId] = useState("");
  const [seats, setSeats] = useState<Seat[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [section, setSection] = useState("");
  const [attendees, setAttendees] = useState<any[]>([]);
  const [selectedAttendee, setSelectedAttendee] = useState("");
  const [selectedSeatId, setSelectedSeatId] = useState("");
  const [draggingSeatId, setDraggingSeatId] = useState("");
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [savingSeat, setSavingSeat] = useState(false);
  const [actionBusy, setActionBusy] = useState("");
  const [generator, setGenerator] = useState({
    section: "A",
    rows: 4,
    seatsPerRow: 10,
    type: "standard",
    gapX: 76,
    gapY: 68,
  });

  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);
  const selectedSeat = seats.find((seat) => seat._id === selectedSeatId);

  const loadEvents = async () => {
    if (!token) return;
    const response = await fetch("/api/stempass/events", { headers });
    const data = await response.json();
    if (response.ok) {
      setEvents(data.events || []);
      setEventId((current) => current || data.events?.[0]?._id || "");
    }
  };

  const loadSeats = async () => {
    if (!token || !eventId) return;
    const params = new URLSearchParams({ eventId });
    if (section) params.set("section", section);
    const response = await fetch(`/api/stempass/seats?${params.toString()}`, { headers });
    const data = await response.json();
    if (response.ok) {
      const nextSeats = (data.seats || []).map((seat: Seat, index: number) => ({
        ...seat,
        layout: seat.layout?.width ? seat.layout : defaultLayout(index),
      }));
      setSeats(nextSeats);
      setSections(data.sections || []);
      if (!section && data.sections?.[0]) setSection(data.sections[0]);
    } else {
      setError(data.error || "Could not load seats");
    }
  };

  const loadAttendees = async () => {
    if (!token || !eventId) return;
    const response = await fetch(`/api/stempass/attendees?eventId=${eventId}`, { headers });
    const data = await response.json();
    if (response.ok) {
      setAttendees(data.attendees || []);
      setSelectedAttendee((current) => current || data.attendees?.[0]?._id || "");
    }
  };

  useEffect(() => {
    loadEvents();
  }, [token]);

  useEffect(() => {
    loadSeats();
    loadAttendees();
  }, [eventId, section, token]);

  const patchSeat = async (seatId: string, updates: Partial<Seat>) => {
    const response = await fetch(`/api/stempass/seats/${seatId}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(updates),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not update seat");
      return null;
    }
    setSeats((current) => current.map((seat) => (seat._id === seatId ? { ...seat, ...data.seat } : seat)));
    return data.seat as Seat;
  };

  const generateSeats = async () => {
    setError("");
    setMessage("");
    setGenerating(true);
    const response = await fetch("/api/stempass/seats", {
      method: "POST",
      headers,
      body: JSON.stringify({ eventId, ...generator }),
    });
    const data = await response.json();
    setGenerating(false);
    if (!response.ok) setError(data.error || "Could not generate seats");
    else {
      setMessage(`Generated ${data.seats.length} seats for section ${generator.section}.`);
      setSection(generator.section);
    }
    loadSeats();
  };

  const assign = async () => {
    if (!selectedSeat || !selectedAttendee) return;
    setError("");
    setMessage("");
    setActionBusy("assign");
    const response = await fetch("/api/stempass/seats/assign", {
      method: "POST",
      headers,
      body: JSON.stringify({ attendeeId: selectedAttendee, seatId: selectedSeat._id }),
    });
    const data = await response.json();
    setActionBusy("");
    if (!response.ok) setError(data.error || "Could not assign seat");
    else setMessage(`Assigned ${data.seat.label} to ${data.attendee.firstName} ${data.attendee.lastName}.`);
    loadSeats();
    loadAttendees();
  };

  const toggleBlock = async () => {
    if (!selectedSeat) return;
    setError("");
    setMessage("");
    setActionBusy("block");
    const endpoint = selectedSeat.status === "blocked" ? "unblock" : "block";
    const response = await fetch(`/api/stempass/seats/${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ seatId: selectedSeat._id }),
    });
    const data = await response.json();
    setActionBusy("");
    if (!response.ok) setError(data.error || "Could not update seat");
    else setMessage(`${data.seat.label} ${endpoint === "block" ? "blocked" : "unblocked"}.`);
    loadSeats();
  };

  const updateSelected = async (updates: Partial<Seat>) => {
    if (!selectedSeat) return;
    setSavingSeat(true);
    await patchSeat(selectedSeat._id, updates);
    setSavingSeat(false);
    setMessage("Seat saved.");
  };

  const pointerPosition = (event: React.PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return {
      x: Math.max(0, event.clientX - (rect?.left || 0)),
      y: Math.max(0, event.clientY - (rect?.top || 0)),
    };
  };

  const startDrag = (event: React.PointerEvent, seat: Seat) => {
    const point = pointerPosition(event);
    const layout = seat.layout || defaultLayout(0);
    setSelectedSeatId(seat._id);
    setDraggingSeatId(seat._id);
    setDragOffset({ x: point.x - layout.x, y: point.y - layout.y });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: React.PointerEvent) => {
    if (!draggingSeatId) return;
    const point = pointerPosition(event);
    setSeats((current) =>
      current.map((seat) =>
        seat._id === draggingSeatId
          ? {
              ...seat,
              layout: {
                ...(seat.layout || defaultLayout(0)),
                x: Math.round(Math.max(0, point.x - dragOffset.x)),
                y: Math.round(Math.max(0, point.y - dragOffset.y)),
              },
            }
          : seat
      )
    );
  };

  const endDrag = async () => {
    if (!draggingSeatId) return;
    const seat = seats.find((item) => item._id === draggingSeatId);
    setDraggingSeatId("");
    if (seat?.layout) {
      await patchSeat(seat._id, { layout: seat.layout });
      setMessage(`${seat.label} position saved.`);
    }
  };

  const counts = {
    available: seats.filter((seat) => seat.status === "available").length,
    assigned: seats.filter((seat) => seat.status === "assigned").length,
    blocked: seats.filter((seat) => seat.status === "blocked").length,
  };

  return (
    <div className="space-y-5">
      <section className="rounded-[20px] border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-sm text-slate-500">Seat map editor</p>
            <h2 className="text-xl font-semibold text-slate-950">Design, drag, assign, and manage venue seats</h2>
          </div>
          <div className="grid gap-2 md:grid-cols-3">
            <select value={eventId} onChange={(e) => { setEventId(e.target.value); setSection(""); setSelectedSeatId(""); }} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm">
              {events.map((event) => <option key={event._id} value={event._id}>{event.name}</option>)}
            </select>
            <select value={section} onChange={(e) => { setSection(e.target.value); setSelectedSeatId(""); }} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm">
              <option value="">All sections</option>
              {sections.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select value={selectedAttendee} onChange={(e) => setSelectedAttendee(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-2 text-sm">
              <option value="">Select attendee</option>
              {attendees.map((attendee) => <option key={attendee._id} value={attendee._id}>{attendee.firstName} {attendee.lastName}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {error ? <AdminNotice type="error" title="Seat action failed" message={error} /> : null}
          {message ? <AdminNotice type="success" title="Done" message={message} /> : null}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        {[
          ["Available", counts.available],
          ["Assigned", counts.assigned],
          ["Blocked", counts.blocked],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[20px] border border-slate-200 bg-white p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
            <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-[20px] border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Grid3X3 size={18} className="text-brand-600" />
                <h3 className="font-semibold text-slate-950">Interactive layout</h3>
              </div>
              <p className="mt-1 text-sm text-slate-500">Drag seats to reposition them. Select a seat to edit details or assign a guest.</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-3 lg:max-w-[520px]">
              <input value={generator.section} onChange={(e) => setGenerator({ ...generator, section: e.target.value.toUpperCase() })} className={inputClass} placeholder="Section" />
              <input type="number" value={generator.rows} onChange={(e) => setGenerator({ ...generator, rows: Number(e.target.value) })} className={inputClass} />
              <input type="number" value={generator.seatsPerRow} onChange={(e) => setGenerator({ ...generator, seatsPerRow: Number(e.target.value) })} className={inputClass} />
              <select value={generator.type} onChange={(e) => setGenerator({ ...generator, type: e.target.value })} className={inputClass}>
                <option value="standard">Standard</option>
                <option value="vip">VIP</option>
                <option value="accessibility">Accessibility</option>
                <option value="reserved">Reserved</option>
              </select>
              <input type="number" value={generator.gapX} onChange={(e) => setGenerator({ ...generator, gapX: Number(e.target.value) })} className={inputClass} />
              <LoadingButton loading={generating} onClick={generateSeats} className="bg-slate-950 text-white">Generate</LoadingButton>
            </div>
          </div>

          <div
            ref={canvasRef}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="relative mt-5 h-[560px] overflow-auto rounded-[18px] border border-slate-200 bg-[linear-gradient(#f8fafc_1px,transparent_1px),linear-gradient(90deg,#f8fafc_1px,transparent_1px)] bg-[size:32px_32px]"
          >
            <div className="absolute left-1/2 top-4 z-0 -translate-x-1/2 rounded-b-[28px] border border-slate-200 bg-white px-16 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Stage
            </div>
            {seats.map((seat, index) => {
              const layout = seat.layout || defaultLayout(index);
              const selected = selectedSeatId === seat._id;
              return (
                <button
                  key={seat._id}
                  onPointerDown={(event) => startDrag(event, seat)}
                  style={{
                    left: layout.x,
                    top: layout.y,
                    width: layout.width,
                    height: layout.height,
                    transform: `rotate(${layout.rotation}deg)`,
                  }}
                  className={`absolute z-10 flex touch-none select-none flex-col items-center justify-center rounded-xl border text-[11px] font-semibold transition ${seatTone(seat, selected)}`}
                  title={`${seat.label} / ${seat.type} / ${seat.status}`}
                >
                  <Armchair size={14} />
                  <span className="mt-0.5 leading-none">{seat.label}</span>
                </button>
              );
            })}
            {!seats.length ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="rounded-2xl bg-white px-5 py-4 text-sm text-slate-500 shadow-sm">Generate a section to start editing the seat map.</p>
              </div>
            ) : null}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-[20px] border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <Move size={18} className="text-brand-600" />
              <h3 className="font-semibold text-slate-950">Seat inspector</h3>
            </div>
            {selectedSeat ? (
              <div className="mt-4 space-y-3">
                <input value={selectedSeat.label} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, label: e.target.value } : seat))} className={inputClass} />
                <div className="grid grid-cols-2 gap-2">
                  <input value={selectedSeat.section} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, section: e.target.value.toUpperCase() } : seat))} className={inputClass} />
                  <input value={selectedSeat.row} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, row: e.target.value.toUpperCase() } : seat))} className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={selectedSeat.number} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, number: Number(e.target.value) } : seat))} className={inputClass} />
                  <input type="number" value={selectedSeat.layout?.rotation || 0} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, layout: { ...(seat.layout || defaultLayout(0)), rotation: Number(e.target.value) } } : seat))} className={inputClass} />
                </div>
                <select value={selectedSeat.type} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, type: e.target.value as Seat["type"] } : seat))} className={inputClass}>
                  <option value="standard">Standard</option>
                  <option value="vip">VIP</option>
                  <option value="accessibility">Accessibility</option>
                  <option value="reserved">Reserved</option>
                </select>
                <select value={selectedSeat.status} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, status: e.target.value as Seat["status"] } : seat))} className={inputClass}>
                  <option value="available">Available</option>
                  <option value="blocked">Blocked</option>
                  <option value="assigned">Assigned</option>
                </select>
                <textarea value={selectedSeat.notes || ""} onChange={(e) => setSeats((current) => current.map((seat) => seat._id === selectedSeat._id ? { ...seat, notes: e.target.value } : seat))} className={`${textareaClass} h-24`} placeholder="Internal notes" />
                <LoadingButton loading={savingSeat} onClick={() => updateSelected(selectedSeat)} className="w-full bg-slate-950 text-white">
                  <Save size={16} />
                  Save seat
                </LoadingButton>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-surface-faint px-4 py-8 text-center text-sm text-slate-500">Select a seat on the map.</p>
            )}
          </section>

          <section className="rounded-[20px] border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-950">Actions</h3>
            <div className="mt-4 space-y-2">
              <LoadingButton loading={actionBusy === "assign"} disabled={!selectedSeat || !selectedAttendee || selectedSeat.status !== "available"} onClick={assign} className="w-full bg-slate-950 text-white">Assign selected seat</LoadingButton>
              <LoadingButton loading={actionBusy === "block"} disabled={!selectedSeat || selectedSeat.status === "assigned"} onClick={toggleBlock} className="w-full border border-slate-200 bg-white text-slate-700">
                {selectedSeat?.status === "blocked" ? <Unlock size={16} /> : <Lock size={16} />}
                {selectedSeat?.status === "blocked" ? "Unblock seat" : "Block seat"}
              </LoadingButton>
            </div>
          </section>

          <section className="rounded-[20px] border border-slate-200 bg-white p-5">
            <h3 className="font-semibold text-slate-950">Legend</h3>
            <div className="mt-4 space-y-2 text-sm">
              {[
                ["Available", "bg-white border-slate-200"],
                ["Assigned", "bg-brand-tint border-brand-600"],
                ["Blocked", "bg-amber-50 border-amber-300"],
                ["VIP", "bg-warning-tint border-warning-accent"],
                ["Accessibility", "bg-info-wash border-info-400"],
              ].map(([label, swatch]) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`h-5 w-8 rounded border ${swatch}`} />
                  <span className="text-slate-600">{label}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
