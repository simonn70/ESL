/* eslint-disable no-console */
const mongoose = require("mongoose");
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

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
};

async function run() {
  await mongoose.connect(required("MONGODB_URL"), {
    dbName: process.env.MONGODB_DB_NAME || "stempass",
  });
  const db = mongoose.connection.db;
  const now = new Date();
  const slug = process.env.BOOTSTRAP_ORGANIZATION_SLUG || "default";
  const name = process.env.BOOTSTRAP_ORGANIZATION_NAME || "Default Organization";
  const currency = (process.env.BOOTSTRAP_CURRENCY || "USD").toUpperCase();
  const unitAmount = Number(process.env.BOOTSTRAP_TAG_PRICE_MINOR || "0");
  if (!Number.isSafeInteger(unitAmount) || unitAmount < 0) throw new Error("BOOTSTRAP_TAG_PRICE_MINOR must be a non-negative integer");

  const organization = await db.collection("organizations").findOneAndUpdate(
    { slug },
    { $setOnInsert: { name, slug, currency, status: "active", billingEmail: "", createdAt: now, updatedAt: now } },
    { upsert: true, returnDocument: "after" }
  );
  const organizationId = organization._id;
  const product = await db.collection("tagproducts").findOneAndUpdate(
    { sku: "MINEW-25-DOUBLE" },
    { $setOnInsert: { sku: "MINEW-25-DOUBLE", name: "Minew 2.5 inch double-sided tag", provider: "minew", attributes: { screenSize: "25", doubleSide: "2" }, isActive: true, createdAt: now, updatedAt: now } },
    { upsert: true, returnDocument: "after" }
  );
  await db.collection("tagprices").updateOne(
    { tagProductId: product._id, currency, effectiveFrom: new Date("2020-01-01T00:00:00.000Z") },
    { $setOnInsert: { tagProductId: product._id, currency, unitAmount, effectiveFrom: new Date("2020-01-01T00:00:00.000Z"), effectiveTo: null, isActive: true, createdAt: now, updatedAt: now } },
    { upsert: true }
  );

  const collections = [
    "admins", "stempassevents", "stempassattendees", "stempasstags", "stempasssettings",
    "stempasscheckinlogs", "stempassnotifications", "stempassregistrationtokens",
  ];
  for (const collectionName of collections) {
    const exists = await db.listCollections({ name: collectionName }).hasNext();
    if (exists) await db.collection(collectionName).updateMany({ organizationId: { $exists: false } }, { $set: { organizationId } });
  }
  await db.collection("stempasstags").updateMany({ tagProductId: { $exists: false } }, { $set: { tagProductId: product._id } });

  const admins = await db.collection("admins").find({ organizationId }).toArray();
  for (const admin of admins) {
    await db.collection("organizationmemberships").updateOne(
      { organizationId, adminId: admin._id },
      { $setOnInsert: { organizationId, adminId: admin._id, role: admin.role === "super_admin" ? "owner" : "admin", status: "active", createdAt: now, updatedAt: now } },
      { upsert: true }
    );
  }
  console.log(`SaaS foundation migrated to organization ${organizationId}; ${admins.length} memberships ensured.`);
  console.log(`Default tag price: ${unitAmount} ${currency} minor units. Review before enabling paid usage.`);
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exitCode = 1;
});
