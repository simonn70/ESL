"use client";
import React from "react";
import { usePathname } from "next/navigation";
import AttendeeShell from "@/components/dashboard/AttendeeShell";
const meta: Record<string,[string,string]> = {
  "/dashboard/attendee":["Welcome back","Find upcoming events, passes, and recent registration activity."],
  "/dashboard/attendee/events":["My events","View upcoming and previous event registrations."],
  "/dashboard/attendee/passes":["My passes","Open QR passes and event check-in instructions."],
  "/dashboard/attendee/profile":["Profile","Manage the personal details shared with event organizers."],
  "/dashboard/attendee/privacy":["Privacy and data","Manage consent, data export, and account deletion requests."],
};
export default function Layout({children}:{children:React.ReactNode}){const pathname=usePathname();const [title,subtitle]=meta[pathname]||["Attendee portal","Your StemPass account."];return <AttendeeShell title={title} subtitle={subtitle}>{children}</AttendeeShell>}
