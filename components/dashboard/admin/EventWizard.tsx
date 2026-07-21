"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarPlus, Check, ImagePlus, Trash2 } from "lucide-react";
import { useAdminStore } from "@/lib/adminStore";
import {
  AdminCard,
  AdminNotice,
  FieldLabel,
  LoadingButton,
  inputClass,
  textareaClass,
} from "@/components/dashboard/admin/AdminPrimitives";

export type EventFormValues = {
  name: string;
  venue: string;
  description: string;
  startDateTime: string;
  endDateTime: string;
  capacity: number;
  checkInStartTime: string;
  checkInEndTime: string;
  tagContent: {
    outline: { summary: string; programme: string; highlights: string; additionalNotes: string };
    instructions: { arrival: string; checkIn: string; navigation: string; supportContact: string };
    sponsorImages: string[];
  };
};

export const emptyEventForm: EventFormValues = {
  name: "",
  venue: "",
  description: "",
  startDateTime: "",
  endDateTime: "",
  capacity: 100,
  checkInStartTime: "",
  checkInEndTime: "",
  tagContent: {
    outline: { summary: "", programme: "", highlights: "", additionalNotes: "" },
    instructions: { arrival: "", checkIn: "", navigation: "", supportContact: "" },
    sponsorImages: [],
  },
};

const steps = [
  { title: "Details", caption: "Name & venue" },
  { title: "Schedule", caption: "Dates & capacity" },
  { title: "Tag content", caption: "Outline & instructions" },
  { title: "Review", caption: "Confirm & save" },
];

const formatWhen = (value: string) => (value ? new Date(value).toLocaleString() : "Not set");

export default function EventWizard({
  mode,
  eventId,
  initial,
}: {
  mode: "create" | "edit";
  eventId?: string;
  initial?: EventFormValues;
}) {
  const router = useRouter();
  const { token } = useAdminStore();
  const [form, setForm] = useState<EventFormValues>(initial ?? emptyEventForm);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const headers = useMemo(
    () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token}` }),
    [token]
  );

  const update = (patch: Partial<EventFormValues>) => setForm((current) => ({ ...current, ...patch }));
  const updateTagContent = (section: "outline" | "instructions", key: string, value: string) =>
    setForm((current) => ({
      ...current,
      tagContent: {
        ...current.tagContent,
        [section]: { ...current.tagContent[section], [key]: value },
      },
    }));

  const addSponsorImages = async (files: FileList | null) => {
    if (!files) return;
    const selected = Array.from(files).slice(0, 6 - form.tagContent.sponsorImages.length);
    setUploadingImages(true);
    setError("");
    try {
      const paths: string[] = [];
      for (const file of selected) {
        const body = new FormData();
        body.append("file", file);
        const response = await fetch("/api/stempass/tags/images", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body,
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || `Could not upload ${file.name}`);
        paths.push(result.path);
      }
      setForm((current) => ({
        ...current,
        tagContent: {
          ...current.tagContent,
          sponsorImages: [...current.tagContent.sponsorImages, ...paths].slice(0, 6),
        },
      }));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload sponsor images");
    } finally {
      setUploadingImages(false);
    }
  };

  const updateSponsorImage = (index: number, value: string) =>
    setForm((current) => ({
      ...current,
      tagContent: {
        ...current.tagContent,
        sponsorImages: current.tagContent.sponsorImages.map((source, itemIndex) =>
          itemIndex === index ? value : source
        ),
      },
    }));

  const removeSponsorImage = (index: number) =>
    setForm((current) => ({
      ...current,
      tagContent: {
        ...current.tagContent,
        sponsorImages: current.tagContent.sponsorImages.filter((_, itemIndex) => itemIndex !== index),
      },
    }));

  const validateStep = (index: number): string => {
    if (index === 0) {
      if (!form.name.trim()) return "Event name is required.";
      if (!form.venue.trim()) return "Venue is required.";
    }
    if (index === 1) {
      if (!form.startDateTime) return "Start date and time is required.";
      if (!form.endDateTime) return "End date and time is required.";
      if (new Date(form.endDateTime) <= new Date(form.startDateTime))
        return "End time must be after the start time.";
      if (!form.capacity || form.capacity < 1) return "Capacity must be at least 1.";
      if (
        form.checkInStartTime &&
        form.checkInEndTime &&
        new Date(form.checkInEndTime) <= new Date(form.checkInStartTime)
      )
        return "Check-in window end must be after its start.";
    }
    return "";
  };

  const next = () => {
    const problem = validateStep(step);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const back = () => {
    setError("");
    setStep((current) => Math.max(current - 1, 0));
  };

  const submit = async () => {
    // Re-validate every step before committing.
    for (let index = 0; index < steps.length - 1; index += 1) {
      const problem = validateStep(index);
      if (problem) {
        setError(problem);
        setStep(index);
        return;
      }
    }

    setSaving(true);
    setError("");
    const url = mode === "edit" ? `/api/stempass/events/${eventId}` : "/api/stempass/events";
    const response = await fetch(url, {
      method: mode === "edit" ? "PATCH" : "POST",
      headers,
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error || "Could not save the event.");
      return;
    }

    const id = data.event?._id || eventId;
    router.push(`/dashboard/admin/events/${id}`);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <AdminCard className="p-4">
        <ol className="flex items-center gap-2">
          {steps.map((item, index) => {
            const active = index === step;
            const done = index < step;
            return (
              <li key={item.title} className="flex flex-1 items-center gap-2">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      active
                        ? "bg-slate-950 text-white"
                        : done
                        ? "bg-success-tint text-success"
                        : "bg-surface-subtle text-slate-500"
                    }`}
                  >
                    {done ? <Check size={15} /> : index + 1}
                  </span>
                  <div className="hidden sm:block">
                    <p className={`text-sm font-semibold ${active ? "text-slate-950" : "text-slate-600"}`}>
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">{item.caption}</p>
                  </div>
                </div>
                {index < steps.length - 1 ? (
                  <span className={`h-px flex-1 ${done ? "bg-success" : "bg-slate-200"}`} />
                ) : null}
              </li>
            );
          })}
        </ol>
      </AdminCard>

      <AdminCard className="p-5">
        {error ? (
          <div className="mb-4">
            <AdminNotice type="error" title="Check this step" message={error} />
          </div>
        ) : null}

        {step === 0 ? (
          <div className="space-y-3">
            <FieldLabel label="Event name">
              <input
                value={form.name}
                onChange={(e) => update({ name: e.target.value })}
                placeholder="StemPass Product Launch"
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="Venue">
              <input
                value={form.venue}
                onChange={(e) => update({ venue: e.target.value })}
                placeholder="Accra Summit Hall"
                className={inputClass}
              />
            </FieldLabel>
            <FieldLabel label="Description (optional)">
              <textarea
                value={form.description}
                onChange={(e) => update({ description: e.target.value })}
                placeholder="Internal notes about this event"
                className={`${textareaClass} h-28`}
              />
            </FieldLabel>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <FieldLabel label="Starts">
                <input
                  type="datetime-local"
                  value={form.startDateTime}
                  onChange={(e) => update({ startDateTime: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
              <FieldLabel label="Ends">
                <input
                  type="datetime-local"
                  value={form.endDateTime}
                  onChange={(e) => update({ endDateTime: e.target.value })}
                  className={inputClass}
                />
              </FieldLabel>
            </div>
            <FieldLabel label="Capacity">
              <input
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => update({ capacity: Number(e.target.value) })}
                className={inputClass}
              />
            </FieldLabel>
            <div className="rounded-lg border border-dashed border-slate-200 bg-surface-subtle p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Check-in window (optional)
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Leave blank to allow check-in for the full event duration.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <FieldLabel label="Check-in opens">
                  <input
                    type="datetime-local"
                    value={form.checkInStartTime}
                    onChange={(e) => update({ checkInStartTime: e.target.value })}
                    className={inputClass}
                  />
                </FieldLabel>
                <FieldLabel label="Check-in closes">
                  <input
                    type="datetime-local"
                    value={form.checkInEndTime}
                    onChange={(e) => update({ checkInEndTime: e.target.value })}
                    className={inputClass}
                  />
                </FieldLabel>
              </div>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-5">
            <div>
              <h3 className="font-semibold text-slate-950">Event outline shown on tags</h3>
              <p className="mt-1 text-sm text-slate-500">Shared by every attendee tag assigned to this event.</p>
              <div className="mt-3 grid gap-3">
                <FieldLabel label="Event summary"><textarea value={form.tagContent.outline.summary} onChange={(e) => updateTagContent("outline", "summary", e.target.value)} placeholder="Purpose, audience, and what attendees should expect." className={`${textareaClass} h-24`} /></FieldLabel>
                <FieldLabel label="Programme / schedule"><textarea value={form.tagContent.outline.programme} onChange={(e) => updateTagContent("outline", "programme", e.target.value)} placeholder={"09:00 Opening\n10:00 Keynote\n12:00 Lunch"} className={`${textareaClass} h-28`} /></FieldLabel>
                <FieldLabel label="Key highlights"><textarea value={form.tagContent.outline.highlights} onChange={(e) => updateTagContent("outline", "highlights", e.target.value)} placeholder="Important sessions, activities, speakers, or deadlines." className={`${textareaClass} h-24`} /></FieldLabel>
                <FieldLabel label="Additional event notes"><textarea value={form.tagContent.outline.additionalNotes} onChange={(e) => updateTagContent("outline", "additionalNotes", e.target.value)} placeholder="Anything else the attendee should see." className={`${textareaClass} h-24`} /></FieldLabel>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-5">
              <h3 className="font-semibold text-slate-950">Tag instructions</h3>
              <p className="mt-1 text-sm text-slate-500">Operational guidance delivered with the event outline.</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <FieldLabel label="Arrival instructions"><textarea value={form.tagContent.instructions.arrival} onChange={(e) => updateTagContent("instructions", "arrival", e.target.value)} placeholder="Arrival time, entrance, parking, or transport." className={`${textareaClass} h-24`} /></FieldLabel>
                <FieldLabel label="Check-in instructions"><textarea value={form.tagContent.instructions.checkIn} onChange={(e) => updateTagContent("instructions", "checkIn", e.target.value)} placeholder="Where and how attendees should check in." className={`${textareaClass} h-24`} /></FieldLabel>
                <FieldLabel label="Venue navigation"><textarea value={form.tagContent.instructions.navigation} onChange={(e) => updateTagContent("instructions", "navigation", e.target.value)} placeholder="Room, floor, zone, or movement guidance." className={`${textareaClass} h-24`} /></FieldLabel>
                <FieldLabel label="Support contact"><textarea value={form.tagContent.instructions.supportContact} onChange={(e) => updateTagContent("instructions", "supportContact", e.target.value)} placeholder="Help desk, coordinator, phone, or emergency guidance." className={`${textareaClass} h-24`} /></FieldLabel>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-5">
              <h3 className="font-semibold text-slate-950">Sponsor images</h3>
              <p className="mt-1 text-sm text-slate-500">
                Add up to six publicly reachable image paths. They map in order to 75SPONSORS1–75SPONSORS6 on tag side B.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.tagContent.sponsorImages.map((source, index) => (
                  <div key={`${source.slice(-20)}-${index}`} className="relative overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
                    {source ? <img src={source.startsWith("/files/") ? `https://cloud.minewesl.com${source}` : source} alt={`Sponsor ${index + 1}`} className="h-20 w-full object-contain" /> : <div className="flex h-20 items-center justify-center text-xs text-slate-400">No image path</div>}
                    <input value={source} onChange={(event) => updateSponsorImage(index, event.target.value)} placeholder="https://example.com/logo.png" className={`${inputClass} mt-2 text-xs`} />
                    <button type="button" onClick={() => removeSponsorImage(index)} aria-label={`Remove sponsor ${index + 1}`} className="absolute right-1.5 top-1.5 rounded-md bg-white/90 p-1.5 text-red-600 shadow">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {form.tagContent.sponsorImages.length < 6 ? (
                  <label className={`flex h-[146px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-surface-subtle text-center text-sm font-medium text-slate-600 hover:border-slate-400 ${uploadingImages ? "pointer-events-none opacity-60" : ""}`}>
                    <ImagePlus size={22} className="mb-2" />
                    {uploadingImages ? "Uploading to Minew…" : "Upload images"}
                    <span className="mt-1 text-xs font-normal text-slate-500">PNG, JPG or WebP · 5 MB max</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" onChange={(event) => { void addSponsorImages(event.target.files); event.target.value = ""; }} />
                  </label>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-slate-950">Review before saving</h3>
            <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200">
              {[
                ["Name", form.name || "—"],
                ["Venue", form.venue || "—"],
                ["Starts", formatWhen(form.startDateTime)],
                ["Ends", formatWhen(form.endDateTime)],
                ["Capacity", `${form.capacity}`],
                ["Check-in opens", formatWhen(form.checkInStartTime)],
                ["Check-in closes", formatWhen(form.checkInEndTime)],
                ["Description", form.description || "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-sm text-slate-500">{label}</dt>
                  <dd className="max-w-[60%] text-right text-sm font-medium text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
            {mode === "create" ? (
              <p className="text-xs text-slate-500">
                The event will be saved as a <span className="font-semibold">draft</span>. You can publish it
                from the events list when you are ready.
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-2">
          {step === 0 ? (
            <Link
              href="/dashboard/admin/events"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              <ArrowLeft size={16} />
              Cancel
            </Link>
          ) : (
            <button
              type="button"
              onClick={back}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          )}

          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Continue
              <ArrowRight size={16} />
            </button>
          ) : (
            <LoadingButton loading={saving} onClick={submit} className="bg-slate-950 text-white">
              <CalendarPlus size={16} />
              {mode === "edit" ? "Save changes" : "Create event"}
            </LoadingButton>
          )}
        </div>
      </AdminCard>
    </div>
  );
}
