"use client";
import { AlertTriangle, RotateCcw } from "lucide-react";
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="grid min-h-screen place-items-center bg-slate-50 px-4"><div className="w-full max-w-lg rounded-xl border border-red-200 bg-white p-6 shadow-sm"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600"><AlertTriangle size={22}/></div><h1 className="mt-5 text-xl font-semibold text-slate-950">This page could not be loaded</h1><p className="mt-2 text-sm leading-6 text-slate-600">Your session and data are safe. Retry the page; if the problem continues, share reference {error.digest || "unavailable"} with support.</p><button onClick={reset} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white"><RotateCcw size={16}/>Try again</button></div></div>;
}
