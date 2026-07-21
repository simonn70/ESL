"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarDays, CheckCircle2, CircleDollarSign, Radio, Users } from "lucide-react";
import { AdminCard, AdminNotice } from "@/components/dashboard/admin/AdminPrimitives";

type Overview = {
  organization: { name: string; currency: string };
  metrics: { activeEvents: number; totalEvents: number; registrations: number; todayCheckIns: number; tagsAssigned: number; tagsAvailable: number; usageAmount: number; usageCount: number; usageCurrency: string };
  events: any[]; recentCheckIns: any[]; alerts: { tone: string; label: string; href: string }[];
};

const badgeTone: Record<string,string> = { live:"bg-emerald-50 text-emerald-700", scheduled:"bg-blue-50 text-blue-700", draft:"bg-slate-100 text-slate-600", closed:"bg-amber-50 text-amber-700" };

export default function OrganizationOverviewPage(){
  const [overview,setOverview]=useState<Overview|null>(null); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  const load=useCallback(async()=>{setLoading(true);setError("");try{const response=await fetch("/api/stempass/dashboard/overview");const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not load organization overview");setOverview(data);}catch(error){setError(error instanceof Error?error.message:"Could not load organization overview");}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);
  const metrics=overview?.metrics;
  const money=new Intl.NumberFormat(undefined,{style:"currency",currency:metrics?.usageCurrency||"USD"}).format((metrics?.usageAmount||0)/100);
  const cards=[
    {label:"Active events",value:metrics?.activeEvents??0,helper:`${metrics?.totalEvents??0} total events`,icon:CalendarDays},
    {label:"Registrations",value:metrics?.registrations??0,helper:"Across active events",icon:Users},
    {label:"Checked in today",value:metrics?.todayCheckIns??0,helper:"Across all venues",icon:CheckCircle2},
    {label:"Tags in use",value:metrics?.tagsAssigned??0,helper:`${metrics?.tagsAvailable??0} available`,icon:Radio},
  ];
  return <div className="space-y-5">
    {error?<AdminNotice type="error" title="Overview unavailable" message={error}/>:null}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm text-slate-500">Organization-wide operations</p><p className="mt-1 text-lg font-semibold text-slate-950">{overview?.organization.name||"Your workspace"}</p></div><div className="flex gap-2"><Link href="/dashboard/admin/events" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300">View all events</Link><Link href="/dashboard/admin/events/new" className="rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white">New event</Link></div></div>

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({label,value,helper,icon:Icon})=><AdminCard key={label} className="p-4"><div className="flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-600"><Icon size={16}/></span></div>{loading?<div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-100"/>:<p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>}<p className="mt-2 text-xs text-slate-500">{helper}</p></AdminCard>)}</section>

    <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <AdminCard className="overflow-hidden"><div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><div><h2 className="font-semibold text-slate-950">Live and upcoming events</h2><p className="mt-1 text-xs text-slate-500">Readiness across the organization</p></div><Link href="/dashboard/admin/events" className="text-sm font-semibold text-violet-700">All events</Link></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3 font-semibold">Event</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Guests</th><th className="px-4 py-3 font-semibold">Check-in</th><th className="px-4 py-3 font-semibold">Tags</th><th className="px-5 py-3"/></tr></thead><tbody className="divide-y divide-slate-100">{overview?.events.length?overview.events.map((event)=><tr key={event._id} className="hover:bg-slate-50/70"><td className="px-5 py-4"><p className="font-semibold text-slate-950">{event.name}</p><div className="mt-1 flex items-center gap-2"><span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold capitalize ${badgeTone[event.status]||badgeTone.draft}`}>{event.status}</span><span className="text-xs text-slate-500">{event.venue}</span></div></td><td className="px-4 py-4 text-slate-600">{new Date(event.startDateTime).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}</td><td className="px-4 py-4 font-medium">{event.registrations}<span className="text-slate-400">/{event.capacity}</span></td><td className="px-4 py-4"><span className="font-medium">{event.checkedIn}</span><span className="ml-1 text-xs text-slate-400">checked in</span></td><td className="px-4 py-4">{event.tagsAssigned}</td><td className="px-5 py-4 text-right"><Link href={`/dashboard/admin/events/${event._id}`} className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-violet-700">Open<ArrowRight size={14}/></Link></td></tr>):<tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">{loading?"Loading events…":"No live or upcoming events."}</td></tr>}</tbody></table></div>
      </AdminCard>

      <div className="space-y-5"><AdminCard className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold text-slate-950">Tag usage this month</p><p className="mt-1 text-xs text-slate-500">Delivered assignments</p></div><CircleDollarSign size={19} className="text-violet-600"/></div><p className="mt-5 text-3xl font-semibold tracking-tight">{money}</p><p className="mt-2 text-xs text-slate-500">{metrics?.usageCount||0} billable tag uses</p><Link href="/dashboard/admin/usage" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-violet-700">Review usage<ArrowRight size={14}/></Link></AdminCard>
        <AdminCard className="p-4"><div className="flex items-center gap-2"><AlertTriangle size={17} className="text-amber-600"/><h2 className="font-semibold">Needs attention</h2></div><div className="mt-3 space-y-2">{overview?.alerts.length?overview.alerts.map((alert)=><Link key={alert.label} href={alert.href} className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-900">{alert.label}<ArrowRight size={14}/></Link>):<div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-800"><CheckCircle2 size={15}/>Operations look healthy</div>}</div></AdminCard></div>
    </section>

    <AdminCard className="p-4"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Recent check-ins</h2><p className="mt-1 text-xs text-slate-500">Latest arrivals across every event</p></div><Link href="/dashboard/admin/reports" className="text-sm font-semibold text-violet-700">Reports</Link></div><div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">{overview?.recentCheckIns.length?overview.recentCheckIns.map((attendee)=><div key={attendee._id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold">{attendee.firstName} {attendee.lastName}</p><p className="mt-1 truncate text-xs text-slate-500">{attendee.eventId?.name||"Event"} · {attendee.tagCode||"No tag"}</p></div><span className="ml-3 shrink-0 text-xs font-medium text-slate-500">{new Date(attendee.checkedInAt).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span></div>):<p className="py-5 text-sm text-slate-500">No organization check-ins yet.</p>}</div></AdminCard>
  </div>;
}
