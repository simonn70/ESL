"use client";
import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthField({ label, icon: Icon, type = "text", error, hint, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; icon: any; error?: string; hint?: string }) {
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  const inputType = password && visible ? "text" : type;
  const id = props.id || props.name;
  return <div><div className="flex items-end justify-between gap-3"><label htmlFor={id} className="text-sm font-semibold text-slate-800">{label}</label>{hint ? <span className="text-xs text-slate-500">{hint}</span> : null}</div><div className="relative mt-2"><Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400"/><input {...props} id={id} type={inputType} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={`h-12 w-full rounded-lg border bg-white pl-11 ${password ? "pr-11" : "pr-3"} text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:ring-4 ${error ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-slate-300 hover:border-slate-400 focus:border-violet-500 focus:ring-violet-100"}`}/>{password ? <button type="button" onClick={()=>setVisible((value)=>!value)} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-400 hover:text-slate-700" aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button> : null}</div>{error ? <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}</div>;
}
