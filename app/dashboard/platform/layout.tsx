"use client";
import React from "react";
import { usePathname } from "next/navigation";
import PlatformShell from "@/components/dashboard/PlatformShell";

const meta: Record<string, [string, string]> = {
  "/dashboard/platform": ["Platform overview", "Monitor customers, usage, revenue, tag availability, and operational health."],
  "/dashboard/platform/organizations": ["Organizations", "Provision, review, suspend, and support customer organizations."],
  "/dashboard/platform/tags": ["Global tag inventory", "Track physical tag ownership, allocation, compatibility, and availability."],
  "/dashboard/platform/pricing": ["Products and pricing", "Manage tag products and versioned per-assignment prices."],
  "/dashboard/platform/usage": ["Platform usage", "Review billable tag deliveries and unreported usage across organizations."],
  "/dashboard/platform/invoices": ["Invoices", "Monitor invoice lifecycle, collections, and payment failures."],
  "/dashboard/platform/adjustments": ["Billing adjustments", "Issue traceable credits and corrections without rewriting usage history."],
  "/dashboard/platform/jobs": ["Background jobs", "Monitor Minew synchronization, billing reporting, and job retries."],
  "/dashboard/platform/integrations": ["Platform integrations", "Monitor environment-managed providers and synchronization health."],
  "/dashboard/platform/audit-log": ["Platform audit log", "Review security-sensitive and financial administrative actions."],
  "/dashboard/platform/settings": ["Platform settings", "Configure supported currencies, operational policies, and billing controls."],
};
export default function Layout({ children }: { children: React.ReactNode }) { const pathname = usePathname(); const [title, subtitle] = meta[pathname] || ["Platform", "StemPass administration."]; return <PlatformShell title={title} subtitle={subtitle}>{children}</PlatformShell>; }
