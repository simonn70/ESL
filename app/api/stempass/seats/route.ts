import { NextRequest, NextResponse } from "next/server";
import StemPassSeat from "@/app/api/model/stempassSeat.model";
import StemPassSeatMap from "@/app/api/model/stempassSeatMap.model";
import StemPassEvent from "@/app/api/model/stempassEvent.model";
import { verifyStemPassAdmin } from "@/lib/stempassAuth";

export async function GET(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "seats", action: "view" });
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  const section = searchParams.get("section");
  const query: Record<string, unknown> = {};
  if (eventId) query.eventId = eventId;
  if (section) query.section = section;

  const seats = await StemPassSeat.find(query).sort({ section: 1, row: 1, number: 1 }).lean();
  const sections = Array.from(new Set(seats.map((seat) => seat.section)));
  return NextResponse.json({ seats, sections });
}

export async function POST(request: NextRequest) {
  const auth = await verifyStemPassAdmin(request, { area: "seats", action: "manage" });
  if (auth.error) return auth.error;

  const body = await request.json();
  const {
    eventId,
    section = "A",
    rows = 4,
    seatsPerRow = 10,
    type = "standard",
    startX = 40,
    startY = 40,
    gapX = 76,
    gapY = 68,
  } = body;
  const event = await StemPassEvent.findById(eventId);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  let seatMap = await StemPassSeatMap.findOne({ eventId });
  if (!seatMap) {
    seatMap = await StemPassSeatMap.create({
      eventId,
      name: `${event.name} Seat Map`,
      venue: event.venue,
      sections: [{ name: section, rows, seatsPerRow }],
      totalSeats: 0,
    });
    event.seatMapId = seatMap._id;
    await event.save();
  }

  const created = [];
  for (let rowIndex = 0; rowIndex < Number(rows); rowIndex += 1) {
    const row = String.fromCharCode(65 + rowIndex);
    for (let number = 1; number <= Number(seatsPerRow); number += 1) {
      const label = `${section}-${row}${number}`;
      const seat = await StemPassSeat.findOneAndUpdate(
        { eventId, label },
        {
          $setOnInsert: {
            eventId,
            seatMapId: seatMap._id,
            section,
            row,
            number,
            label,
            type,
            status: "available",
            layout: {
              x: Number(startX) + (number - 1) * Number(gapX),
              y: Number(startY) + rowIndex * Number(gapY),
              width: 56,
              height: 48,
              rotation: 0,
            },
          },
        },
        { upsert: true, new: true }
      );
      created.push(seat);
    }
  }

  seatMap.totalSeats = await StemPassSeat.countDocuments({ eventId });
  await seatMap.save();

  return NextResponse.json({ seatMap, seats: created }, { status: 201 });
}
