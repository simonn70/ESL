/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Armchair,
  Bell,
  CalendarDays,
  CheckCircle2,
  LogOut,
  Mail,
  MoreHorizontal,
  Plus,
  QrCode,
  RadioTower,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import useTokenStore from '@/lib/store';

type EventStatus = 'Live' | 'Draft' | 'Scheduled';
type AttendeeStatus = 'Confirmed' | 'Pending' | 'Checked in';

type EventItem = {
  id: number;
  name: string;
  venue: string;
  date: string;
  attendees: number;
  checkedIn: number;
  seatsFilled: number;
  status: EventStatus;
};

type AttendeeItem = {
  id: number;
  name: string;
  company: string;
  event: string;
  seat: string;
  qrCode: string;
  status: AttendeeStatus;
};

type NavItem = {
  label: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: CalendarDays },
  { label: 'Attendees', icon: Users },
  { label: 'Registration', icon: QrCode },
  { label: 'Seat Maps', icon: Armchair },
  { label: 'Settings', icon: Settings },
];

const initialEvents: EventItem[] = [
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

const initialAttendees: AttendeeItem[] = [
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

const eventStatusClass = (status: EventStatus) => {
  if (status === 'Live') return 'bg-[#edf9f2] text-[#2d9d62]';
  if (status === 'Scheduled') return 'bg-[#eef3ff] text-[#5b7cff]';
  return 'bg-[#fff2df] text-[#f09a2d]';
};

const attendeeStatusClass = (status: AttendeeStatus) => {
  if (status === 'Checked in') return 'bg-[#edf9f2] text-[#2d9d62]';
  if (status === 'Confirmed') return 'bg-[#f0edff] text-[#6f5df6]';
  return 'bg-[#fff2df] text-[#f09a2d]';
};

export default function AdminDashboard() {
  const { clearToken }: any = useTokenStore();
  const router = useRouter();
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [attendees] = useState<AttendeeItem[]>(initialAttendees);
  const [eventName, setEventName] = useState('');
  const [venue, setVenue] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [attendeeSearch, setAttendeeSearch] = useState('');

  const filteredAttendees = useMemo(() => {
    const query = attendeeSearch.trim().toLowerCase();
    if (!query) return attendees;

    return attendees.filter((attendee) =>
      [attendee.name, attendee.company, attendee.event, attendee.seat, attendee.qrCode]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [attendeeSearch, attendees]);

  const totalAttendees = events.reduce((sum, event) => sum + event.attendees, 0);
  const totalCheckedIn = events.reduce((sum, event) => sum + event.checkedIn, 0);
  const totalSeats = events.reduce((sum, event) => sum + event.seatsFilled, 0);

  const handleLogout = () => {
    clearToken();
    router.push('/sign-in');
  };

  const handleCreateEvent = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventName || !venue || !eventDate) return;

    setEvents((current) => [
      {
        id: Date.now(),
        name: eventName,
        venue,
        date: eventDate,
        attendees: 0,
        checkedIn: 0,
        seatsFilled: 0,
        status: 'Draft',
      },
      ...current,
    ]);

    setEventName('');
    setVenue('');
    setEventDate('');
  };

  return (
    <div className="min-h-screen bg-[#eef0f8] p-3 md:p-4">
      <div className="overflow-hidden rounded-[36px] border border-white/80 bg-white shadow-[0_30px_90px_rgba(85,89,124,0.12)]">
        <div className="grid lg:grid-cols-[220px_1fr_320px]">
          <aside className="border-b border-slate-200 bg-[#fcfcff] p-6 lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#7c6cf7] text-sm font-bold text-white">
                SP
              </div>
              <div>
                <p className="font-playfair text-xl text-slate-950">StemPass</p>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Overview</p>
              </div>
            </div>

            <div className="mt-10 space-y-2">
              {navItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium ${
                      index === 0 ? 'bg-[#f0edff] text-[#6f5df6]' : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-10 rounded-[28px] bg-[#f7f5ff] p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-[#8b7ff7]">Tag shell</p>
              <p className="mt-2 text-sm font-semibold text-slate-900">Connected and stable</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">Last registration payload sync was 14 seconds ago.</p>
            </div>

            <button
              onClick={handleLogout}
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700"
            >
              <LogOut size={16} />
              Logout
            </button>
          </aside>

          <main className="border-r border-slate-200 p-5 md:p-6">
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-center md:justify-between">
              <label className="flex items-center gap-3 rounded-full border border-slate-200 bg-[#fbfbfe] px-4 py-3 text-sm text-slate-400 md:min-w-[360px]">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search events, attendees, or seats..."
                  className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                />
              </label>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500">
                  <Mail size={16} />
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500">
                  <Bell size={16} />
                </div>
                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-white px-3 py-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0edff] text-xs font-semibold text-[#6f5df6]">
                    AD
                  </div>
                  <span className="text-sm font-medium text-slate-700">Admin</span>
                </div>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#6f5df6] via-[#7c6cf7] to-[#8d7fff] p-6 text-white">
              <p className="text-xs uppercase tracking-[0.3em] text-white/75">StemPass dashboard</p>
              <h1 className="mt-3 max-w-xl text-balance text-3xl leading-tight md:text-4xl">
                Manage events, attendees, QR registration, and seating from one calm interface.
              </h1>
              <div className="mt-6 flex flex-wrap gap-3">
                <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">Live event monitoring</span>
                <span className="rounded-full border border-white/20 px-4 py-2 text-sm">Tag-shell integration</span>
                <span className="rounded-full border border-white/20 px-4 py-2 text-sm">Seat allocation flow</span>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {[
                ['Events', events.length.toString()],
                ['Attendees', totalAttendees.toString()],
                ['Checked in', totalCheckedIn.toString()],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[24px] border border-slate-200 bg-[#fbfbfe] p-4">
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_1fr]">
              <section className="rounded-[28px] border border-slate-200 bg-[#fbfbfe] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Create event</p>
                    <h2 className="text-xl text-slate-950">Add and manage events</h2>
                  </div>
                  <Plus size={18} className="text-[#6f5df6]" />
                </div>

                <form onSubmit={handleCreateEvent} className="mt-5 grid gap-3">
                  <input
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="Event name"
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Venue"
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                  />
                  <input
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    placeholder="June 25, 2026"
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                  />
                  <button type="submit" className="rounded-2xl bg-[#7c6cf7] px-4 py-3 text-sm font-semibold text-white">
                    Add event
                  </button>
                </form>
              </section>

              <section className="rounded-[28px] border border-slate-200 bg-[#fbfbfe] p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">Operations flow</p>
                    <h2 className="text-xl text-slate-950">Registration pipeline</h2>
                  </div>
                  <RadioTower size={18} className="text-[#6f5df6]" />
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    ['QR registration', 'Guests scan the code from the tag shell'],
                    ['Attendee match', 'StemPass validates the attendee record'],
                    ['Seat response', 'System returns the assigned seat instantly'],
                  ].map(([title, desc], index) => (
                    <div key={title} className="flex gap-3 rounded-2xl bg-white px-4 py-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f0edff] text-sm font-semibold text-[#6f5df6]">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{title}</p>
                        <p className="text-xs text-slate-500">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <section className="mt-6 rounded-[28px] border border-slate-200 bg-white p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm text-slate-500">Attendee management</p>
                  <h2 className="text-xl text-slate-950">Search and track attendees</h2>
                </div>
                <label className="flex items-center gap-3 rounded-full border border-slate-200 bg-[#fbfbfe] px-4 py-3 text-sm text-slate-400 md:w-[320px]">
                  <Search size={16} />
                  <input
                    value={attendeeSearch}
                    onChange={(e) => setAttendeeSearch(e.target.value)}
                    placeholder="Search attendee, event, or seat"
                    className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </label>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-sm text-slate-500">
                      <th className="pb-4 font-medium">Attendee</th>
                      <th className="pb-4 font-medium">Event</th>
                      <th className="pb-4 font-medium">Seat</th>
                      <th className="pb-4 font-medium">QR code</th>
                      <th className="pb-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAttendees.map((attendee) => (
                      <tr key={attendee.id} className="border-b border-slate-100">
                        <td className="py-4">
                          <p className="font-semibold text-slate-950">{attendee.name}</p>
                          <p className="text-xs text-slate-500">{attendee.company}</p>
                        </td>
                        <td className="py-4 text-sm text-slate-600">{attendee.event}</td>
                        <td className="py-4">
                          <span className="rounded-full bg-[#f7f5ff] px-3 py-1 text-xs font-semibold text-[#6f5df6]">
                            {attendee.seat}
                          </span>
                        </td>
                        <td className="py-4 text-sm font-medium text-slate-700">{attendee.qrCode}</td>
                        <td className="py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${attendeeStatusClass(attendee.status)}`}>
                            {attendee.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </main>

          <aside className="bg-[#fbfbfe] p-5 md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg text-slate-950">Statistics</h2>
              <MoreHorizontal size={18} className="text-slate-400" />
            </div>

            <div className="mt-5 rounded-[26px] bg-white px-4 py-5 text-center">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-[#f1efff] bg-[#faf8ff] text-2xl font-semibold text-[#6f5df6]">
                SP
              </div>
              <p className="mt-4 text-xl font-semibold text-slate-950">Good morning</p>
              <p className="mt-1 text-sm text-slate-500">Keep the event flow smooth and visible.</p>
            </div>

            <div className="mt-5 rounded-[26px] bg-white p-4">
              <div className="flex items-end gap-3">
                {[35, 48, 36, 62, 32].map((value, index) => (
                  <div key={index} className="flex-1">
                    <div className="flex h-28 items-end rounded-2xl bg-[#f8f7ff] p-2">
                      <div
                        className={`w-full rounded-2xl ${index === 3 ? 'bg-[#7c6cf7]' : 'bg-[#dcd6ff]'}`}
                        style={{ height: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-[26px] bg-white p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-950">Event list</h3>
                <span className="text-sm text-[#6f5df6]">See all</span>
              </div>
              <div className="space-y-3">
                {events.map((event) => (
                  <div key={event.id} className="rounded-2xl bg-[#fbfbfe] px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{event.name}</p>
                        <p className="text-xs text-slate-500">
                          {event.venue} • {event.date}
                        </p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${eventStatusClass(event.status)}`}>
                        {event.status}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <Users size={13} />
                      {event.attendees} attendees
                      <CheckCircle2 size={13} className="ml-2" />
                      {event.checkedIn} checked in
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-[26px] bg-white p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-950">Seat status</h3>
                <span className="text-sm text-[#6f5df6]">{totalSeats} assigned</span>
              </div>
              <div className="space-y-3">
                {[
                  ['Section A', '46 filled'],
                  ['Section B', '54 filled'],
                  ['VIP block', '12 filled'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between rounded-2xl bg-[#fbfbfe] px-4 py-3">
                    <p className="text-sm font-semibold text-slate-900">{label}</p>
                    <span className="rounded-full bg-[#f0edff] px-3 py-1 text-xs font-semibold text-[#6f5df6]">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
