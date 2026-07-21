import { NextRequest, NextResponse } from "next/server";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

const allowedTransitions: Record<string, string[]> = {
  draft: ["scheduled", "archived"],
  scheduled: ["live", "draft", "closed", "archived"],
  live: ["closed"],
  closed: ["archived", "scheduled"],
  archived: [],
};

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await verifyStemPassAdmin(request, { area: "events", action: "edit" });
  if (auth.error) return auth.error;

  const { status } = await request.json();
  const event = await StemPassEvent.findOne({ _id: params.id, organizationId: auth.admin.organizationId });
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  if (!allowedTransitions[event.status]?.includes(status)) {
    return NextResponse.json(
      { error: `Cannot move event from ${event.status} to ${status}` },
      { status: 400 }
    );
  }

  event.status = status;
  event.updatedBy = auth.admin.id;
  await event.save();

  return NextResponse.json({ event });
}
