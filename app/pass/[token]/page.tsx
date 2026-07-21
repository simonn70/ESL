"use client";

import React, { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Clock, MapPin, Ticket } from "lucide-react";

type Pass = {
  expired: boolean;
  attendee: {
    firstName: string;
    lastName: string;
    company: string;
    tagCode: string;
    status: string;
    checkedInAt: string | null;
  };
  event: {
    name: string;
    venue: string;
    startDateTime: string;
    endDateTime: string;
    status: string;
  };
};

const statusLabel: Record<string, string> = {
  registered: "Registered",
  pending: "Pending",
  checked_in: "Checked in",
  cancelled: "Cancelled",
  no_show: "No show",
};

export default function PassPage({ params }: { params: { token: string } }) {
  const [pass, setPass] = useState<Pass | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/stempass/pass/${encodeURIComponent(params.token)}`);
      const data = await response.json();
      setLoading(false);
      if (!response.ok) {
        setError(data.error || "This pass is not valid.");
        return;
      }
      setPass(data.pass);
    };
    load();
  }, [params.token]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-sm font-bold text-white">SP</div>
          <span className="text-lg font-semibold text-slate-950">StemPass</span>
        </div>

        {loading ? (
          <div className="glass-panel p-8 text-center">
            <p className="text-sm text-slate-500">Loading your pass...</p>
          </div>
        ) : error ? (
          <div className="glass-panel p-8 text-center">
            <Ticket className="mx-auto text-slate-300" size={40} />
            <p className="mt-4 font-semibold text-slate-950">Pass unavailable</p>
            <p className="mt-1 text-sm text-slate-500">{error}</p>
          </div>
        ) : pass ? (
          <div className="glass-panel overflow-hidden">
            <div className="bg-gradient-to-br from-[#7c6cf7] via-[#8f84ff] to-[#b6aaff] px-6 py-7 text-white">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/75">Event pass</p>
              <h1 className="mt-2 text-2xl font-semibold leading-tight">{pass.event.name}</h1>
              <div className="mt-4 space-y-1.5 text-sm text-white/90">
                <p className="flex items-center gap-2"><MapPin size={15} />{pass.event.venue}</p>
                <p className="flex items-center gap-2"><CalendarDays size={15} />{new Date(pass.event.startDateTime).toLocaleString()}</p>
              </div>
            </div>

            <div className="px-6 py-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Attendee</p>
              <p className="mt-1 text-xl font-semibold text-slate-950">
                {pass.attendee.firstName} {pass.attendee.lastName}
              </p>
              {pass.attendee.company ? <p className="text-sm text-slate-500">{pass.attendee.company}</p> : null}

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface-subtle px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Electronic tag</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">{pass.attendee.tagCode || "Unassigned"}</p>
                </div>
                <div className="rounded-xl bg-surface-subtle px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Status</p>
                  <p className="mt-1 text-lg font-semibold text-slate-950">{statusLabel[pass.attendee.status] || pass.attendee.status}</p>
                </div>
              </div>

              {pass.attendee.status === "checked_in" && pass.attendee.checkedInAt ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                  <CheckCircle2 size={18} />
                  Checked in at {new Date(pass.attendee.checkedInAt).toLocaleTimeString()}
                </div>
              ) : pass.expired ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                  <Clock size={18} />
                  This pass has expired. Contact the organizer if you need help.
                </div>
              ) : (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-surface-subtle px-4 py-3 text-sm font-medium text-slate-600">
                  <Ticket size={18} />
                  Show this pass at the entrance for check-in.
                </div>
              )}
            </div>
          </div>
        ) : null}

        <p className="mt-5 text-center text-xs text-slate-400">Powered by StemPass</p>
      </div>
    </div>
  );
}
