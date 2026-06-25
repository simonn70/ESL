const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((line) => line && !line.trim().startsWith("#") && line.includes("="))
    .forEach((line) => {
      const index = line.indexOf("=");
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim();
      if (!process.env[key]) process.env[key] = value;
    });
}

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

const Admin =
  mongoose.models.Admin ||
  mongoose.model(
    "Admin",
    new mongoose.Schema(
      {
        name: String,
        email: { type: String, unique: true },
        password: String,
        role: String,
        isActive: Boolean,
        permissions: mongoose.Schema.Types.Mixed,
        lastLogin: Date,
      },
      { timestamps: true }
    )
  );

async function main() {
  const email = "admin@stempass.io";
  const password = "StemPass2026!";

  await mongoose.connect(MONGODB_URL, { dbName: "testing-mentee" });

  const admin = await Admin.findOneAndUpdate(
    { email },
    {
      name: "StemPass Super Admin",
      email,
      password: await bcrypt.hash(password, 12),
      role: "super_admin",
      isActive: true,
      permissions,
    },
    { upsert: true, new: true }
  );

  console.log(`Admin ready: ${admin.email}`);
  console.log(`Password reset to: ${password}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
