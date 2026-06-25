"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ShieldCheck, UserPlus, X } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import { stempassPermissions } from "@/lib/stempassPermissions";
import { AdminCard, AdminNotice, EmptyState, FieldLabel, LoadingButton, inputClass } from "@/components/dashboard/admin/AdminPrimitives";

type AdminRow = {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  permissions?: Record<string, Record<string, boolean>>;
  lastLogin?: string | null;
};

type PermMatrix = Record<string, Record<string, boolean>>;

const emptyCreate = { name: "", email: "", password: "", role: "admin" };

export default function AdminsPage() {
  const { token, admin: currentAdmin } = useAdminStore();
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [form, setForm] = useState(emptyCreate);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [permDraft, setPermDraft] = useState<PermMatrix | null>(null);
  const headers = useMemo(() => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }), [token]);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    const response = await fetch("/api/stempass/admins", { headers });
    const data = await response.json();
    setLoading(false);
    if (response.ok) setAdmins(data.admins || []);
    else setError(data.error || "Could not load admins");
  };

  useEffect(() => {
    load();
  }, [token]);

  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setCreating(true);
    const response = await fetch("/api/stempass/admins", { method: "POST", headers, body: JSON.stringify(form) });
    const data = await response.json();
    setCreating(false);
    if (!response.ok) {
      setError(data.error || "Could not create admin");
      return;
    }
    setMessage(`${data.admin.name} added.`);
    setForm(emptyCreate);
    load();
  };

  const patch = async (id: string, body: Record<string, unknown>, label: string) => {
    setError("");
    setMessage("");
    setBusyId(id);
    const response = await fetch(`/api/stempass/admins/${id}`, { method: "PATCH", headers, body: JSON.stringify(body) });
    const data = await response.json();
    setBusyId("");
    if (!response.ok) {
      setError(data.error || "Could not update admin");
      return;
    }
    setMessage(label);
    load();
  };

  const openPermissions = (row: AdminRow) => {
    setEditingId(row._id);
    setPermDraft(JSON.parse(JSON.stringify(row.permissions || stempassPermissions)));
  };

  const togglePerm = (area: string, action: string) => {
    setPermDraft((current) => {
      if (!current) return current;
      return { ...current, [area]: { ...current[area], [action]: !current[area]?.[action] } };
    });
  };

  const savePermissions = async () => {
    if (!editingId || !permDraft) return;
    await patch(editingId, { permissions: permDraft }, "Permissions updated.");
    setEditingId("");
    setPermDraft(null);
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
      <AdminCard className="h-fit p-4">
        <div className="flex items-center gap-2">
          <UserPlus size={18} className="text-brand" />
          <h2 className="text-lg font-semibold text-slate-950">Add an admin</h2>
        </div>
        <div className="mt-3 space-y-2">
          {error ? <AdminNotice type="error" title="Action failed" message={error} /> : null}
          {message ? <AdminNotice type="success" title="Done" message={message} /> : null}
        </div>
        <form onSubmit={create} className="mt-3 space-y-3">
          <FieldLabel label="Full name">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Jane Mensah" />
          </FieldLabel>
          <FieldLabel label="Email">
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} placeholder="jane@stempass.io" />
          </FieldLabel>
          <FieldLabel label="Temporary password">
            <input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} placeholder="At least 8 characters" />
          </FieldLabel>
          <FieldLabel label="Role">
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
              <option value="admin">Admin</option>
              <option value="super_admin">Super admin</option>
            </select>
          </FieldLabel>
          <LoadingButton loading={creating} className="w-full bg-slate-950 text-white">
            <UserPlus size={16} />
            Create admin
          </LoadingButton>
        </form>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-slate-950">Team</h3>
          <p className="mt-1 text-sm text-slate-500">Super admins always have full access. Adjust each admin&apos;s permissions as needed.</p>
        </div>

        <div className="divide-y divide-slate-100">
          {admins.map((row) => {
            const isSelf = row._id === currentAdmin?.id;
            return (
              <div key={row._id} className="px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold text-slate-950">{row.name}</p>
                      <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${row.role === "super_admin" ? "bg-brand-tint text-brand-600" : "bg-slate-100 text-slate-600"}`}>
                        {row.role.replace("_", " ")}
                      </span>
                      {!row.isActive ? <span className="rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600">inactive</span> : null}
                      {isSelf ? <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs font-semibold text-slate-500">you</span> : null}
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-500">{row.email}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={row.role}
                      disabled={busyId === row._id}
                      onChange={(e) => patch(row._id, { role: e.target.value }, "Role updated.")}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700"
                    >
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super admin</option>
                    </select>
                    {row.role !== "super_admin" ? (
                      <button
                        onClick={() => openPermissions(row)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
                      >
                        Permissions
                      </button>
                    ) : null}
                    <LoadingButton
                      loading={busyId === row._id}
                      disabled={isSelf}
                      onClick={() => patch(row._id, { isActive: !row.isActive }, row.isActive ? "Admin deactivated." : "Admin reactivated.")}
                      className={row.isActive ? "bg-red-50 text-red-600" : "bg-green-600 text-white"}
                    >
                      {row.isActive ? "Deactivate" : "Activate"}
                    </LoadingButton>
                  </div>
                </div>

                {editingId === row._id && permDraft ? (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-surface-subtle p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={16} className="text-brand" />
                        <p className="text-sm font-semibold text-slate-950">Permissions for {row.name}</p>
                      </div>
                      <button onClick={() => { setEditingId(""); setPermDraft(null); }} className="text-slate-400 hover:text-slate-700">
                        <X size={18} />
                      </button>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {Object.entries(permDraft).map(([area, actions]) => (
                        <div key={area} className="rounded-lg border border-slate-200 bg-white p-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{area}</p>
                          <div className="mt-2 space-y-1.5">
                            {Object.entries(actions).map(([action, value]) => (
                              <label key={action} className="flex items-center justify-between text-sm text-slate-700">
                                <span className="capitalize">{action}</span>
                                <input type="checkbox" checked={Boolean(value)} onChange={() => togglePerm(area, action)} />
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex justify-end">
                      <LoadingButton loading={busyId === row._id} onClick={savePermissions} className="bg-slate-950 text-white">
                        Save permissions
                      </LoadingButton>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}

          {!admins.length ? (
            <div className="p-4">
              <EmptyState title={loading ? "Loading admins..." : "No admins yet"} description="Add your first teammate using the form." />
            </div>
          ) : null}
        </div>
      </AdminCard>
    </div>
  );
}
