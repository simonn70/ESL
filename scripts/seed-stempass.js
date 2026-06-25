const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const MONGODB_URL =
  process.env.MONGODB_URL ||
  "mongodb+srv://simonadjei70:kanasset@cluster0.zn12f.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const permissions = {
  events: { view: true, create: true, edit: true, delete: true },
  attendees: { view: true, create: true, edit: true, import: true },
  registration: { scan: true, manage: true },
  seats: { view: true, assign: true, manage: true },
  reports: { view: true, export: true },
  settings: { view: true, edit: true },
  admins: { manage: true },
};

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
const makeToken = () => crypto.randomBytes(32).toString("base64url");

const Admin = mongoose.models.Admin || mongoose.model("Admin", new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: String,
  isActive: Boolean,
  permissions: mongoose.Schema.Types.Mixed,
}, { timestamps: true }));

const Event = mongoose.models.StemPassEvent || mongoose.model("StemPassEvent", new mongoose.Schema({}, { strict: false, timestamps: true }));
const Attendee = mongoose.models.StemPassAttendee || mongoose.model("StemPassAttendee", new mongoose.Schema({}, { strict: false, timestamps: true }));
const SeatMap = mongoose.models.StemPassSeatMap || mongoose.model("StemPassSeatMap", new mongoose.Schema({}, { strict: false, timestamps: true }));
const Seat = mongoose.models.StemPassSeat || mongoose.model("StemPassSeat", new mongoose.Schema({}, { strict: false, timestamps: true }));
const Token = mongoose.models.StemPassRegistrationToken || mongoose.model("StemPassRegistrationToken", new mongoose.Schema({}, { strict: false, timestamps: true }));
const Log = mongoose.models.StemPassCheckInLog || mongoose.model("StemPassCheckInLog", new mongoose.Schema({}, { strict: false, timestamps: { createdAt: true, updatedAt: false } }));
const Settings = mongoose.models.StemPassSettings || mongoose.model("StemPassSettings", new mongoose.Schema({}, { strict: false, timestamps: true }));

async function main() {
  await mongoose.connect(MONGODB_URL, { dbName: "testing-mentee" });

  const password = "StemPass2026!";
  const admin = await Admin.findOneAndUpdate(
    { email: "admin@stempass.io" },
    {
      name: "StemPass Super Admin",
      email: "admin@stempass.io",
      password: await bcrypt.hash(password, 12),
      role: "super_admin",
      isActive: true,
      permissions,
    },
    { upsert: true, new: true }
  );

  await Settings.findOneAndUpdate({}, {
    venueDefaults: { venueName: "Accra Summit Hall", defaultCapacity: 180 },
    notificationRules: { inAppAlerts: true, emailPasses: false, duplicateScanAlerts: true },
    qrExpiry: { enabled: false, hours: 72 },
    checkInPolicies: { allowScheduledCheckIn: true, earlyCheckInMinutes: 120, lateCheckInMinutes: 240 },
    seatAssignmentMode: "hybrid",
    branding: { brandName: "StemPass", primaryColor: "#6f5df6" },
    integrations: {},
  }, { upsert: true, new: true });

  const event = await Event.findOneAndUpdate(
    { name: "StemPass Product Launch" },
    {
      name: "StemPass Product Launch",
      description: "Demo launch event for the StemPass admin system.",
      venue: "Accra Summit Hall",
      startDateTime: new Date("2026-06-20T17:00:00.000Z"),
      endDateTime: new Date("2026-06-20T21:30:00.000Z"),
      capacity: 180,
      status: "live",
      checkInStartTime: new Date("2026-06-20T14:00:00.000Z"),
      checkInEndTime: new Date("2026-06-20T22:00:00.000Z"),
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    { upsert: true, new: true }
  );

  await Event.findOneAndUpdate(
    { name: "Partner Strategy Forum" },
    {
      name: "Partner Strategy Forum",
      description: "Upcoming partner event.",
      venue: "Ridge Conference Wing",
      startDateTime: new Date("2026-07-08T09:00:00.000Z"),
      endDateTime: new Date("2026-07-08T13:00:00.000Z"),
      capacity: 96,
      status: "scheduled",
      checkInStartTime: new Date("2026-07-08T07:00:00.000Z"),
      checkInEndTime: new Date("2026-07-08T14:00:00.000Z"),
      createdBy: admin._id,
      updatedBy: admin._id,
    },
    { upsert: true, new: true }
  );

  const seatMap = await SeatMap.findOneAndUpdate(
    { eventId: event._id },
    { eventId: event._id, name: "Launch Hall Map", venue: event.venue, sections: [{ name: "A" }, { name: "B" }, { name: "VIP" }], totalSeats: 0 },
    { upsert: true, new: true }
  );
  await Event.findByIdAndUpdate(event._id, { seatMapId: seatMap._id });

  for (const section of ["A", "B", "VIP"]) {
    for (const row of ["A", "B", "C"]) {
      for (let number = 1; number <= 8; number += 1) {
        const label = `${section}-${row}${number}`;
        await Seat.findOneAndUpdate(
          { eventId: event._id, label },
          { eventId: event._id, seatMapId: seatMap._id, section, row, number, label, type: section === "VIP" ? "vip" : "standard", status: "available", attendeeId: null },
          { upsert: true, new: true }
        );
      }
    }
  }
  await SeatMap.findByIdAndUpdate(seatMap._id, { totalSeats: await Seat.countDocuments({ eventId: event._id }) });

  const demoPeople = [
    ["Ama", "Kwarteng", "ama@northaxis.test", "North Axis Media", "vip"],
    ["Daniel", "Ofori", "daniel@vista.test", "Vista Events", "guest"],
    ["Elsie", "Mensah", "elsie@primecircle.test", "Prime Circle", "guest"],
  ];

  for (const [firstName, lastName, email, company, role] of demoPeople) {
    let attendee = await Attendee.findOne({ eventId: event._id, email });
    if (!attendee) {
      const token = makeToken();
      const tokenHash = hashToken(token);
      attendee = await Attendee.create({ eventId: event._id, firstName, lastName, email, company, role, status: "registered", qrTokenHash: tokenHash });
      await Token.create({ eventId: event._id, attendeeId: attendee._id, tokenHash });
      console.log(`${email} QR token: ${token}`);
    }
  }

  const firstAttendee = await Attendee.findOne({ eventId: event._id });
  if (firstAttendee && !firstAttendee.checkedInAt) {
    firstAttendee.status = "checked_in";
    firstAttendee.checkedInAt = new Date();
    firstAttendee.checkedInBy = admin._id;
    await firstAttendee.save();
    await Log.create({ eventId: event._id, attendeeId: firstAttendee._id, qrTokenHash: firstAttendee.qrTokenHash, status: "success", message: "Seed check-in", checkedInBy: admin._id, deviceInfo: { seed: true } });
  }

  console.log("StemPass seed complete.");
  console.log("Admin login: admin@stempass.io / StemPass2026!");
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
