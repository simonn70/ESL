"use client";

import React from "react";
import EventWorkspaceShell from "@/components/dashboard/admin/EventWorkspaceShell";

export default function EventLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { eventId: string };
}) {
  return <EventWorkspaceShell eventId={params.eventId}>{children}</EventWorkspaceShell>;
}
