"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2, LockKeyhole, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import AuthField from "@/components/auth/AuthField";
import AuthShell from "@/components/auth/AuthShell";
import { useAdminStore } from "@/lib/adminStore";
import { dashboardHomeFor } from "@/lib/dashboardAccess";

export default function LoginPage(){
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState("");
  const router=useRouter(); const {login,isLoading,admin,hasHydrated,sessionStatus,verifyToken}=useAdminStore();
  useEffect(()=>{if(!hasHydrated)return;if(sessionStatus==="authenticated"&&admin)router.replace(dashboardHomeFor(admin));else if(sessionStatus==="idle")void verifyToken();},[admin,hasHydrated,router,sessionStatus,verifyToken]);
  const submit=async(event:React.FormEvent)=>{event.preventDefault();setError("");if(!email.trim()||!password){setError("Enter your email and password to continue.");return;}const result=await login(email.trim(),password);if(result.success)router.replace(dashboardHomeFor(useAdminStore.getState().admin));else setError(result.error||"We could not sign you in.");};
  return <AuthShell eyebrow="Workspace access" title="Welcome back" description="Sign in to manage your organization, events, attendees, and electronic tags." footer={<>New to StemPass? <Link href="/signup" className="font-semibold text-violet-700 hover:text-violet-800">Create a free workspace</Link></>}>
    {error?<div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700" role="alert"><AlertCircle size={18} className="mt-0.5 shrink-0"/><span>{error}</span></div>:null}
    <form onSubmit={submit} className="space-y-5" noValidate><AuthField label="Work email" name="email" type="email" icon={Mail} value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" required/><div><div className="mb-2 flex items-center justify-between"><span className="sr-only">Password</span><Link href="mailto:support@stempass.io?subject=Password%20reset" className="ml-auto text-xs font-semibold text-violet-700 hover:text-violet-800">Forgot password?</Link></div><AuthField label="Password" name="password" type="password" icon={LockKeyhole} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required/></div><button type="submit" disabled={isLoading} aria-busy={isLoading||undefined} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:cursor-wait disabled:opacity-70">{isLoading?<><Loader2 size={17} className="animate-spin"/>Signing in…</>:<>Sign in<ArrowRight size={17}/></>}</button></form>
    <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500"><LockKeyhole size={13}/>Protected by a secure, revocable session</div>
  </AuthShell>;
}
