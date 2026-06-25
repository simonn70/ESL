import type { LucideIcon } from 'lucide-react';
import {
  CalendarDays,
  Settings,
} from 'lucide-react';

export type EventStatus = 'Live' | 'Draft' | 'Scheduled';
export type AttendeeStatus = 'Confirmed' | 'Pending' | 'Checked in';

export type EventItem = {
  id: number;
  name: string;
  venue: string;
  date: string;
  attendees: number;
  checkedIn: number;
  seatsFilled: number;
  status: EventStatus;
};

export type AttendeeItem = {
  id: number;
  name: string;
  company: string;
  event: string;
  seat: string;
  qrCode: string;
  status: AttendeeStatus;
};

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const adminNavItems: AdminNavItem[] = [
  { label: 'Dashboard', href: '/dashboard/admin', icon: CalendarDays },
  { label: 'Events', href: '/dashboard/admin/events', icon: CalendarDays },
  { label: 'Settings', href: '/dashboard/admin/settings', icon: Settings },
];

export const stempassEvents: EventItem[] = [
  {
    id: 1,
    name: 'StemPass Product Launch',
    venue: 'Accra Summit Hall',
    date: 'May 30, 2026',
    attendees: 180,
    checkedIn: 122,
    seatsFilled: 128,
    status: 'Live',
  },
  {
    id: 2,
    name: 'Partner Strategy Forum',
    venue: 'Ridge Conference Wing',
    date: 'June 08, 2026',
    attendees: 96,
    checkedIn: 0,
    seatsFilled: 61,
    status: 'Scheduled',
  },
  {
    id: 3,
    name: 'VIP Investor Breakfast',
    venue: 'Palm Convention Suite',
    date: 'June 14, 2026',
    attendees: 42,
    checkedIn: 0,
    seatsFilled: 28,
    status: 'Draft',
  },
];

export const stempassAttendees: AttendeeItem[] = [
  {
    id: 1,
    name: 'Ama Kwarteng',
    company: 'North Axis Media',
    event: 'StemPass Product Launch',
    seat: 'B-14',
    qrCode: 'SP-AMA-014',
    status: 'Checked in',
  },
  {
    id: 2,
    name: 'Daniel Ofori',
    company: 'Vista Events',
    event: 'StemPass Product Launch',
    seat: 'C-09',
    qrCode: 'SP-DAN-219',
    status: 'Confirmed',
  },
  {
    id: 3,
    name: 'Elsie Mensah',
    company: 'Prime Circle',
    event: 'Partner Strategy Forum',
    seat: 'A-05',
    qrCode: 'SP-ELS-402',
    status: 'Pending',
  },
];

export const eventStatusClass = (status: EventStatus) => {
  if (status === 'Live') return 'bg-[#edf9f2] text-[#2d9d62]';
  if (status === 'Scheduled') return 'bg-[#eef3ff] text-[#5b7cff]';
  return 'bg-[#fff2df] text-[#f09a2d]';
};

export const attendeeStatusClass = (status: AttendeeStatus) => {
  if (status === 'Checked in') return 'bg-[#edf9f2] text-[#2d9d62]';
  if (status === 'Confirmed') return 'bg-[#f0edff] text-[#6f5df6]';
  return 'bg-[#fff2df] text-[#f09a2d]';
};

export const queueData = [
  { label: 'Entrance A', value: '34 waiting' },
  { label: 'VIP desk', value: '8 priority' },
  { label: 'Seat support', value: '12 requests' },
];
