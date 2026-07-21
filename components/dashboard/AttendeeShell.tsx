"use client";
import React from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { attendeeNavigation } from "@/lib/dashboardNavigation";

export default function AttendeeShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <DashboardShell productLabel="StemPass" workspaceLabel="Attendee portal" role="attendee" navigation={attendeeNavigation} title={title} subtitle={subtitle} requireAdminSession={false}>{children}</DashboardShell>;
}
