"use client";

import React, { useEffect, useMemo, useState } from "react";
import EventWizard, { EventFormValues, emptyEventForm } from "@/components/dashboard/admin/EventWizard";
import { AdminCard, AdminNotice } from "@/components/dashboard/admin/AdminPrimitives";
import { useAdminStore } from "@/lib/adminStore";

const toLocalInput = (value?: string) => (value ? value.slice(0, 16) : "");

export default function EditEventPage({ params }: { params: { eventId: string } }) {
  const { token } = useAdminStore();
  const [initial, setInitial] = useState<EventFormValues | null>(null);
  const [error, setError] = useState("");
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  useEffect(() => {
    const load = async () => {
      if (!token) return;
      const response = await fetch(`/api/stempass/events/${params.eventId}`, { headers });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Could not load this event.");
        return;
      }
      const event = data.event;
      setInitial({
        ...emptyEventForm,
        name: event.name || "",
        venue: event.venue || "",
        description: event.description || "",
        startDateTime: toLocalInput(event.startDateTime),
        endDateTime: toLocalInput(event.endDateTime),
        capacity: event.capacity ?? 100,
        checkInStartTime: toLocalInput(event.checkInStartTime),
        checkInEndTime: toLocalInput(event.checkInEndTime),
        tagContent: {
          outline: {
            summary: event.tagContent?.outline?.summary || "",
            programme: event.tagContent?.outline?.programme || "",
            highlights: event.tagContent?.outline?.highlights || "",
            additionalNotes: event.tagContent?.outline?.additionalNotes || "",
          },
          instructions: {
            arrival: event.tagContent?.instructions?.arrival || "",
            checkIn: event.tagContent?.instructions?.checkIn || "",
            navigation: event.tagContent?.instructions?.navigation || "",
            supportContact: event.tagContent?.instructions?.supportContact || "",
          },
          sponsorImages: event.tagContent?.sponsorImages || [],
        },
      });
    };
    load();
  }, [token, params.eventId]);

  if (error) {
    return <AdminNotice type="error" title="Event unavailable" message={error} />;
  }

  if (!initial) {
    return (
      <AdminCard className="p-6">
        <p className="text-sm text-slate-500">Loading event details...</p>
      </AdminCard>
    );
  }

  return <EventWizard mode="edit" eventId={params.eventId} initial={initial} />;
}
