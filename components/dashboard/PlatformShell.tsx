"use client";
import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { platformNavigation } from "@/lib/dashboardNavigation";
import { useAdminStore } from "@/lib/adminStore";

export default function PlatformShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  const admin = useAdminStore((state) => state.admin);
  const router = useRouter();
  useEffect(() => { if (admin && admin.role !== "super_admin") router.replace("/dashboard/admin"); }, [admin, router]);
  if (admin && admin.role !== "super_admin") return null;
  return <DashboardShell productLabel="StemPass" workspaceLabel="Platform administration" role="platform_admin" navigation={platformNavigation} title={title} subtitle={subtitle}>{children}</DashboardShell>;
}
