"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Battery, Radio, Search, Wifi, WifiOff } from "lucide-react";

export default function PlatformTagInventoryPage() {
  const [devices, setDevices] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/platform/tags");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load tag inventory");
      setDevices(data.devices || []);
      setProducts(data.products || []);
      setSelections(Object.fromEntries((data.devices || []).map((device: any) => [device._id, device.mappingStatus === "confirmed" ? String(device.tagProductId || "") : ""])));
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load tag inventory");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const saveMapping = async (deviceId: string, tagProductId: string) => {
    setSavingId(deviceId);
    setError("");
    try {
      const response = await fetch(`/api/platform/tags/${deviceId}/mapping`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tagProductId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update catalog mapping");
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update catalog mapping");
    } finally {
      setSavingId("");
    }
  };

  const filtered = useMemo(() => devices.filter((device) => `${device.code} ${device.organizationName || ""} ${device.productName || ""} ${device.status}`.toLowerCase().includes(query.toLowerCase())), [devices, query]);
  const online = devices.filter((device) => device.status === "online").length;
  const mapped = devices.filter((device) => device.mappingStatus === "confirmed").length;

  return <div className="space-y-5">
    {error ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}
    <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-900">Only confirmed, online, unallocated devices count as catalog availability.</div>
    <section className="grid gap-3 sm:grid-cols-3">
      <Metric label="Discovered devices" value={devices.length} />
      <Metric label="Online" value={online} />
      <Metric label="Catalog mapped" value={mapped} />
    </section>
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 px-3 sm:max-w-sm"><Search size={15} className="text-slate-400"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search devices or products" className="w-full bg-transparent text-sm outline-none"/></label>
        <Link href="/dashboard/platform/integrations" className="text-sm font-semibold text-violet-700">Sync Minew inventory</Link>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1100px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Device</th><th className="px-4 py-3">Connection</th><th className="px-4 py-3">Battery</th><th className="px-4 py-3">Display</th><th className="px-4 py-3">Catalog product</th><th className="px-4 py-3">Allocation</th><th className="px-5 py-3">Sync</th></tr></thead>
        <tbody className="divide-y divide-slate-100">{filtered.length ? filtered.map((device) => {
          const selected = selections[device._id] || "";
          const current = device.mappingStatus === "confirmed" ? String(device.tagProductId || "") : "";
          return <tr key={device._id} className="hover:bg-slate-50">
            <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-700"><Radio size={17}/></span><div><p className="font-semibold">{device.code}</p><p className="mt-1 text-xs text-slate-500">Minew</p></div></div></td>
            <td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold ${device.status === "online" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{device.status === "online" ? <Wifi size={13}/> : <WifiOff size={13}/>} {device.status}</span></td>
            <td className="px-4 py-4"><span className="inline-flex items-center gap-1.5"><Battery size={15} className="text-slate-400"/>{device.battery ?? "—"}{device.battery != null ? "%" : ""}</span></td>
            <td className="px-4 py-4 text-slate-600">{device.screenSize || "—"}{device.doubleSide === "2" ? " · Double-sided" : ""}</td>
            <td className="px-4 py-4"><div className="flex min-w-[260px] items-center gap-2"><select value={selected} onChange={(event) => setSelections((state) => ({ ...state, [device._id]: event.target.value }))} className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs outline-none focus:border-violet-400"><option value="">Unmapped</option>{products.map((product) => <option key={product._id} value={product._id}>{product.name} · {product.sku}</option>)}</select><button disabled={savingId === device._id || selected === current} onClick={() => void saveMapping(device._id, selected)} className="h-9 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">{savingId === device._id ? "Saving…" : selected ? "Confirm" : "Unmap"}</button></div><p className={`mt-1 text-xs ${device.mappingStatus === "confirmed" ? "text-emerald-700" : "text-amber-700"}`}>{device.mappingStatus === "confirmed" ? "Confirmed" : "Requires mapping"}</p></td>
            <td className="px-4 py-4">{device.allocated ? <><p className="font-medium">{device.organizationName}</p><p className="mt-1 text-xs capitalize text-slate-500">{device.assignmentStatus}</p></> : <span className="text-slate-400">Unallocated</span>}</td>
            <td className="px-5 py-4"><span className="text-xs font-semibold capitalize text-slate-600">{device.syncStatus || "Not assigned"}</span></td>
          </tr>;
        }) : <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">{loading ? "Loading tag inventory…" : "No Minew devices found. Open Integrations and sync inventory."}</td></tr>}</tbody>
      </table></div>
    </section>
  </div>;
}

function Metric({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></div>;
}
