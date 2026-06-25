import crypto from "crypto";

export const generateQrToken = () => crypto.randomBytes(32).toString("base64url");

export const hashQrToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const toCsv = (rows: Record<string, unknown>[]) => {
  if (!rows.length) return "";

  const headers = Object.keys(rows[0]);
  const escapeCell = (value: unknown) => {
    const raw = value == null ? "" : String(value);
    return /[",\n\r]/.test(raw) ? `"${raw.replace(/"/g, '""')}"` : raw;
  };

  return [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => escapeCell(row[header])).join(",")),
  ].join("\n");
};
