"use client";

import React from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { DashboardRole, organizationNavigation } from "@/lib/dashboardNavigation";
import { useAdminStore } from "@/lib/adminStore";

export default function AdminShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  const admin = useAdminStore((state) => state.admin);
  const role = (admin?.membershipRole || (admin?.role === "super_admin" ? "owner" : "admin")) as DashboardRole;
  return <DashboardShell productLabel="StemPass" workspaceLabel="Organization workspace" role={role} navigation={organizationNavigation} title={title} subtitle={subtitle}>{children}</DashboardShell>;
}
