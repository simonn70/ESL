"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

export const AdminCard = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <section className={`rounded-lg border border-slate-200 bg-white shadow-sm ${className}`}>
    {children}
  </section>
);

export const AdminNotice = ({
  type,
  title,
  message,
}: {
  type: "success" | "error" | "info";
  title?: string;
  message: string;
}) => {
  const tone =
    type === "success"
      ? "border-green-200 bg-green-50 text-green-800"
      : type === "error"
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-blue-200 bg-blue-50 text-blue-800";
  const Icon = type === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div className={`flex items-start gap-3 rounded-lg border px-3 py-3 text-sm ${tone}`} role="status">
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        <p className={title ? "mt-0.5 leading-5" : "leading-5"}>{message}</p>
      </div>
    </div>
  );
};

export const LoadingButton = ({
  children,
  loading,
  className = "",
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
}) => (
  <button
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  >
    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
    {children}
  </button>
);

export const EmptyState = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) => (
  <div className="rounded-lg border border-dashed border-slate-300 bg-surface-subtle px-5 py-8 text-center">
    <p className="font-semibold text-slate-950">{title}</p>
    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
    {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
  </div>
);

export const FieldLabel = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <label className="block">
    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</span>
    <div className="mt-1">{children}</div>
  </label>
);

export const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100";

export const textareaClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100";
