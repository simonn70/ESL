'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  QrCode,
  RadioTower,
  ScanLine,
  Sparkles,
  Users,
} from 'lucide-react';
import SiteHeader from '@/components/marketing/SiteHeader';
import SiteFooter from '@/components/marketing/SiteFooter';

const features = [
  {
    title: 'Attendee Management',
    description: 'Create events, upload guest lists, and keep every check-in desk working from one clean attendee source.',
    icon: Users,
  },
  {
    title: 'QR Registration',
    description: 'Publish QR access for registration and arrival so guests move through entry without bottlenecks.',
    icon: QrCode,
  },
  {
    title: 'Tag-Shell Sync',
    description: 'Connect your electronic tag shell to live registration payloads and update the arrival experience in real time.',
    icon: RadioTower,
  },
  {
    title: 'Live Seat Flow',
    description: 'Return the right section and seat as soon as attendance is confirmed, with less manual intervention.',
    icon: CheckCircle2,
  },
];

const workflow = [
  'Create the event and define the attendee and seating plan.',
  'Upload or add attendees, then publish registration access.',
  'Display the QR code through the tag shell for incoming guests.',
  'Validate arrivals and route each attendee to the right seat instantly.',
];

const streamCards = [
  {
    title: 'Arrival Experience',
    description: 'Design calmer first impressions with elegant registration flow and less desk congestion.',
    tag: 'Experience',
  },
  {
    title: 'Venue Rhythm',
    description: 'Keep operations balanced from entry points to seating zones with better visibility.',
    tag: 'Flow',
  },
  {
    title: 'Admin Confidence',
    description: 'Give organizers a softer, cleaner dashboard that keeps the right signals in focus.',
    tag: 'Control',
  },
];

const Landing = () => {
  return (
    <div className="min-h-screen text-slate-950">
      <SiteHeader />

      <main>
        <section className="relative overflow-hidden">
          <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-[#ddd6ff] blur-3xl" />
          <div className="absolute right-0 top-20 h-72 w-72 rounded-full bg-[#ffe3c2] blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-60 w-60 rounded-full bg-[#e7ecff] blur-3xl" />
          <div className="absolute inset-x-0 top-24 h-px bg-gradient-to-r from-transparent via-[#d9d4ff] to-transparent" />

          <div className="container-custom relative py-12 md:py-20">
            <div className="grid items-center gap-14 lg:grid-cols-[0.92fr_1.08fr]">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-[#ddd9ff] bg-[#f5f2ff] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#6f5df6]">
                  <Sparkles size={14} />
                  Modern event operating system
                </div>

                <h1 className="mt-6 max-w-3xl text-balance text-4xl leading-[1.02] text-slate-950 md:text-6xl">
                  Premium event arrival, reimagined.
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
                  StemPass helps organizers choreograph attendee flow, QR registration, smart display sync, and seating with the polish of a modern product and the clarity of an operations tool.
                </p>

                <div className="mt-8 flex flex-wrap gap-4">
                  <Link href="/admin/login" className="inline-flex items-center gap-2 rounded-full bg-[#7c6cf7] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#6f5df6]">
                    Open Dashboard
                    <ArrowRight size={16} />
                  </Link>
                  <Link href="#platform" className="rounded-full border border-[#e4e6f2] bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#fbfbfe]">
                    Explore Platform
                  </Link>
                </div>

              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.08 }}
                className="relative"
              >
                <div className="absolute -left-8 top-10 h-28 w-28 rounded-full border border-white/50 bg-white/40 blur-2xl" />
                <div className="absolute -right-4 bottom-16 h-24 w-24 rounded-full bg-[#cfc7ff] opacity-60 blur-2xl" />
                <div className="relative overflow-hidden rounded-[44px] border border-white/80 bg-[linear-gradient(145deg,#ffffff_0%,#f8f4ff_42%,#fff6ee_100%)] p-6 shadow-[0_30px_100px_rgba(85,89,124,0.12)]">
                  <div className="absolute left-8 top-8 h-44 w-44 rounded-full border border-[#ebe6ff]" />
                  <div className="absolute right-10 top-14 h-24 w-24 rounded-full border border-[#f6d7b6]" />
                  <div className="absolute left-1/2 top-[22%] h-[52%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-[#ddd6ff] to-transparent" />

                  <div className="relative grid gap-5">
                    <div className="grid gap-4 sm:grid-cols-[1.15fr_0.85fr]">
                      <div className="rounded-[36px] bg-gradient-to-br from-[#7c6cf7] via-[#9488ff] to-[#c5bbff] p-7 text-white">
                        <p className="text-xs uppercase tracking-[0.3em] text-white/72">Arrival sequence</p>
                        <h2 className="mt-4 max-w-sm text-3xl leading-tight">
                          Scan. Welcome. Seat.
                        </h2>
                        <p className="mt-4 max-w-xs text-sm leading-7 text-white/84">
                          A guest experience that feels guided instead of rushed.
                        </p>
                      </div>

                      <div className="rounded-[32px] border border-[#ececf5] bg-white p-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6f5df6]">System posture</p>
                        <p className="mt-4 text-2xl leading-tight text-slate-950">
                          Soft on the surface.
                          <br />
                          Precise underneath.
                        </p>
                        <div className="mt-6 flex items-end gap-2">
                          {[30, 44, 36, 58, 48, 70].map((value, index) => (
                            <div key={index} className="flex-1">
                              <div className="flex h-24 items-end rounded-2xl bg-[#faf8ff] p-2">
                                <div
                                  className={`w-full rounded-2xl ${index === 3 || index === 5 ? 'bg-[#7c6cf7]' : 'bg-[#dfd9ff]'}`}
                                  style={{ height: `${value}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[32px] border border-[#ececf5] bg-white px-5 py-5">
                      <div className="grid gap-4 sm:grid-cols-3">
                        {[
                          {
                            icon: ScanLine,
                            title: 'Attendee flow',
                            desc: 'Guests move through entry with less friction',
                            tone: 'bg-[#f0edff] text-[#6f5df6]',
                          },
                          {
                            icon: QrCode,
                            title: 'QR visibility',
                            desc: 'Registration stays easy to find and easy to trust',
                            tone: 'bg-[#fff2df] text-[#f09a2d]',
                          },
                          {
                            icon: RadioTower,
                            title: 'Sync clarity',
                            desc: 'Tag shell stays current while arrivals keep moving',
                            tone: 'bg-[#eef3ff] text-[#5b7cff]',
                          },
                        ].map((item) => {
                          const Icon = item.icon;

                          return (
                            <div key={item.title} className="rounded-[24px] bg-[#fbfbfe] p-4">
                              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.tone}`}>
                                <Icon size={18} />
                              </div>
                              <p className="mt-4 text-base font-semibold text-slate-950">{item.title}</p>
                              <p className="mt-2 text-sm leading-6 text-slate-500">{item.desc}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="platform" className="py-20">
          <div className="container-custom">
            <div className="mb-12 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#6f5df6]">Platform</p>
              <h2 className="mt-3 text-4xl text-slate-950 md:text-5xl">
                A softer design system with a serious operations backbone.
              </h2>
              <p className="mt-4 text-base leading-8 text-slate-600 md:text-lg">
                The new StemPass direction combines modern productivity-app elegance with the clarity event organizers need during high-pressure moments.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-[30px] border border-white/80 bg-white p-6 shadow-[0_18px_50px_rgba(85,89,124,0.06)]"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3f0ff] text-[#6f5df6]">
                      <Icon size={22} />
                    </div>
                    <h3 className="mt-5 text-2xl text-slate-950">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">{feature.description}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="py-20">
          <div className="container-custom">
            <div className="rounded-[38px] border border-white/80 bg-white p-8 shadow-[0_20px_60px_rgba(85,89,124,0.08)] md:p-10">
              <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#6f5df6]">Workflow</p>
                  <h2 className="mt-3 text-4xl text-slate-950">The event journey feels smoother at every step.</h2>
                  <p className="mt-4 text-base leading-8 text-slate-600">
                    StemPass is built around the actual administrative sequence, not just decorative UI blocks.
                  </p>
                </div>

                <div className="space-y-4">
                  {workflow.map((step, index) => (
                    <div key={step} className="flex gap-4 rounded-[26px] bg-[#fbfbfe] px-5 py-5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7c6cf7] text-sm font-bold text-white">
                        {index + 1}
                      </div>
                      <p className="pt-1 text-base leading-7 text-slate-700">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20">
          <div className="container-custom">
            <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#6f5df6]">Experience Layer</p>
                <h2 className="mt-3 text-4xl text-slate-950 md:text-5xl">More than a dashboard. A polished event interface.</h2>
              </div>
              <Link href="/admin/login" className="text-sm font-semibold text-[#6f5df6]">
                View dashboard
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {streamCards.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_18px_50px_rgba(85,89,124,0.06)]"
                >
                  <div
                    className={`h-44 ${
                      index === 0
                        ? 'bg-[radial-gradient(circle_at_top_left,_#c9c0ff,_#8d7fff_45%,_#fff_100%)]'
                        : index === 1
                        ? 'bg-[radial-gradient(circle_at_center,_#ffe0b8,_#fff4e7_45%,_#fff_100%)]'
                        : 'bg-[radial-gradient(circle_at_top,_#dce4ff,_#f3f6ff_40%,_#fff_100%)]'
                    }`}
                  />
                  <div className="p-6">
                    <span className="rounded-full bg-[#f0edff] px-3 py-1 text-xs font-semibold text-[#6f5df6]">
                      {card.tag}
                    </span>
                    <h3 className="mt-4 text-2xl text-slate-950">{card.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{card.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-8 pt-8">
          <div className="container-custom">
            <div className="rounded-[38px] bg-gradient-to-r from-[#7c6cf7] via-[#8f84ff] to-[#b6aaff] px-8 py-10 text-white md:px-12 md:py-14">
              <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/75">StemPass</p>
                  <h2 className="mt-3 text-4xl md:text-5xl">A refined operating system for event organizers.</h2>
                  <p className="mt-4 max-w-2xl text-base leading-8 text-white/85">
                    Designed to make event operations feel lighter, faster, and more intentional from the first scan to the final seat.
                  </p>
                </div>

                <Link href="/admin/login" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-sm font-semibold text-[#6f5df6] transition-all hover:-translate-y-0.5">
                  Go to Dashboard
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};

export default Landing;
