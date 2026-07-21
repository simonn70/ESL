"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, ImageIcon, Plus, Save, Upload, X } from "lucide-react";

const blank = { id: "", sku: "", name: "", description: "", image: "", screenSize: "25", doubleSide: "2", currency: "USD", price: "", isActive: true, deviceIds: [] as string[] };

export default function CatalogPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [form, setForm] = useState<any>(blank);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/platform/catalog");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load catalog");
      setProducts(data.products || []);
      setDevices(data.devices || []);
    } catch (loadError) { setError(loadError instanceof Error ? loadError.message : "Could not load catalog"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const edit = (product: any) => {
    setForm({ id: product._id, sku: product.sku, name: product.name, description: product.description || "", image: product.images?.[0] || "", screenSize: product.attributes?.screenSize || "", doubleSide: product.attributes?.doubleSide || "", currency: product.price?.currency || "USD", price: product.price ? String(product.price.unitAmount / 100) : "", isActive: product.isActive, deviceIds: devices.filter((device) => device.mappingStatus === "confirmed" && String(device.tagProductId) === String(product._id)).map((device) => String(device._id)) });
    setOpen(true);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch(form.id ? `/api/platform/catalog/${form.id}` : "/api/platform/catalog", { method: form.id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, images: form.image ? [form.image] : [], unitAmount: Math.round(Number(form.price) * 100) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save product");
      setOpen(false); setForm({ ...blank, deviceIds: [] }); await load();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Could not save product"); }
    finally { setSaving(false); }
  };

  const uploadImage = async (file?: File) => {
    if (!file) return;
    setUploading(true); setError("");
    try {
      const body = new FormData(); body.append("file", file);
      const response = await fetch("/api/platform/catalog/images", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not upload image");
      setForm((current: any) => ({ ...current, image: data.path }));
    } catch (uploadError) { setError(uploadError instanceof Error ? uploadError.message : "Could not upload image"); }
    finally { setUploading(false); }
  };

  return <div className="space-y-5">
    {error ? <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><div><p className="font-semibold">{products.length} catalog products</p><p className="mt-1 text-xs text-slate-500">Products and the physical devices allocated to them</p></div><button onClick={() => { setForm({ ...blank, deviceIds: [] }); setOpen(true); }} className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white"><Plus size={16}/>New product</button></div>
    {open ? <form onSubmit={save} className="rounded-xl border border-violet-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between"><div><h2 className="font-semibold">{form.id ? "Edit product" : "Create product"}</h2><p className="mt-1 text-xs text-slate-500">Define the product, price and its physical inventory.</p></div><button type="button" onClick={() => setOpen(false)} className="p-2 text-slate-500"><X size={18}/></button></div>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Field label="Product name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" required/></Field>
        <Field label="SKU"><input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} disabled={Boolean(form.id)} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm disabled:bg-slate-50" required/></Field>
        <Field label="Price"><input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" required/></Field>
        <Field label="Currency"><select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"><option>USD</option><option>GHS</option><option>EUR</option><option>GBP</option></select></Field>
        <div className="md:col-span-2"><p className="text-xs font-semibold text-slate-600">Product image</p><div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 p-3">{form.image ? <img src={form.image} alt="Product preview" className="h-16 w-20 rounded-md object-cover"/> : <span className="grid h-16 w-20 place-items-center rounded-md bg-slate-100"><ImageIcon size={20} className="text-slate-400"/></span>}<div className="flex flex-wrap gap-2"><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white"><Upload size={14}/>{uploading ? "Uploading…" : form.image ? "Replace image" : "Upload image"}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading} onChange={(event) => void uploadImage(event.target.files?.[0])} className="sr-only"/></label>{form.image ? <button type="button" onClick={() => setForm({ ...form, image: "" })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">Remove</button> : null}<p className="basis-full text-xs text-slate-500">PNG, JPEG or WebP · maximum 5 MB</p></div></div></div>
        <Field label="Screen size"><input value={form.screenSize} onChange={(e) => setForm({ ...form, screenSize: e.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"/></Field>
        <Field label="Display"><select value={form.doubleSide} onChange={(e) => setForm({ ...form, doubleSide: e.target.value })} className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"><option value="1">Single-sided</option><option value="2">Double-sided</option></select></Field>
        <label className="text-xs font-semibold text-slate-600 md:col-span-2 xl:col-span-3">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm"/></label>
        <label className="flex items-center gap-2 self-end rounded-lg bg-slate-50 px-3 py-3 text-sm font-medium"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })}/>Published</label>
      </div>
      <DevicePicker devices={devices} form={form} setForm={setForm}/>
      <div className="mt-5 flex justify-end"><button disabled={saving || uploading} className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"><Save size={16}/>{saving ? "Saving…" : "Save product"}</button></div>
    </form> : null}
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{products.length ? products.map((product) => <article key={product._id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"><div className="grid h-44 place-items-center bg-slate-100">{product.images?.[0] ? <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover"/> : <ImageIcon size={28} className="text-slate-300"/>}</div><div className="p-5"><div className="flex justify-between gap-3"><div><h2 className="font-semibold">{product.name}</h2><p className="mt-1 text-xs text-slate-500">{product.sku}</p></div><button onClick={() => edit(product)} className="rounded-lg border border-slate-200 p-2"><Edit3 size={15}/></button></div><p className="mt-3 line-clamp-2 min-h-10 text-sm text-slate-600">{product.description || "No description provided."}</p><div className="mt-4 flex items-end justify-between border-t pt-4"><div><p className="text-2xl font-semibold">{product.price ? new Intl.NumberFormat(undefined, { style: "currency", currency: product.price.currency }).format(product.price.unitAmount / 100) : "No price"}</p><p className="text-xs text-slate-500">per tag</p></div><div className="text-right text-xs text-slate-500"><p>{product.inventory.online} online</p><p>{product.inventory.total} devices</p></div></div></div></article>) : <div className="col-span-full py-16 text-center text-sm text-slate-500">{loading ? "Loading catalog…" : "No products yet."}</div>}</section>
  </div>;
}

function DevicePicker({ devices, form, setForm }: any) {
  return <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex justify-between"><div><p className="text-sm font-semibold">Allocate physical devices</p><p className="mt-1 text-xs text-slate-500">Select the Minew devices represented by this product.</p></div><span className="text-xs font-semibold text-violet-700">{form.deviceIds.length} selected</span></div><div className="mt-3 grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2 xl:grid-cols-3">{devices.map((device: any) => { const here = form.id && String(device.tagProductId) === String(form.id); const elsewhere = device.mappingStatus === "confirmed" && device.tagProductId && !here; const id = String(device._id); return <label key={id} className={`flex items-center gap-3 rounded-lg border p-3 text-sm ${elsewhere ? "cursor-not-allowed bg-slate-100 opacity-60" : "cursor-pointer bg-white"}`}><input type="checkbox" checked={form.deviceIds.includes(id)} disabled={Boolean(elsewhere)} onChange={(e) => setForm({ ...form, deviceIds: e.target.checked ? [...form.deviceIds, id] : form.deviceIds.filter((value: string) => value !== id) })}/><span className="min-w-0"><b className="block truncate">{device.code}</b><small className="block truncate text-slate-500">{elsewhere ? `Assigned to ${device.productName}` : `${device.status} · ${device.screenSize || "Size unknown"}`}</small></span></label>; })}{!devices.length ? <p className="col-span-full py-5 text-center text-sm text-slate-500">Sync Minew inventory to discover devices.</p> : null}</div></div>;
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) { return <label className={`text-xs font-semibold text-slate-600 ${wide ? "md:col-span-2" : ""}`}>{label}{children}</label>; }
