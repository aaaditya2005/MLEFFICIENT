import { registrationWindow, receiptLimit, receiptTypes } from "./registrationSettings.js";

export function sheetsConfigured() {
  return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(process.env.REGISTRATION_SCRIPT_URL || "")
    && (process.env.REGISTRATION_SCRIPT_KEY || "").length >= 32;
}

function validImage(type, data) {
  if (!receiptTypes.includes(type) || typeof data !== "string" || data.length > receiptLimit * 4 / 3) return false;
  const bytes = Buffer.from(data, "base64");
  if (bytes.length < 16 || bytes.toString("base64") !== data) return false;
  if (type === "image/png") return bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  if (type === "image/jpeg") return bytes.subarray(0, 3).toString("hex") === "ffd8ff";
  return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
}

export async function register(body, loadConfig) {
  const invalid = [400, { error: "Check the participant details and attach a valid JPG, PNG or WebP up to 3 MB." }];
  if (!sheetsConfigured()) return [503, { error: "Submissions are unavailable. Please contact the event team." }];
  if (!body || typeof body.id !== "string" || !/^[a-f0-9-]{36}$/i.test(body.id)) return invalid;
  const fields = {};
  for (const key of ["name", "email", "whatsapp", "branch", "year", "rollNumber", "registrationNumber"]) {
    const value = body[key];
    if (typeof value !== "string" || !value.trim() || value.length > 150 || /[\x00-\x1f]/.test(value)) return invalid;
    fields[key] = value.trim();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ||
      !/^\+?\d(?:[ -]?\d){6,14}$/.test(fields.whatsapp) ||
      !validImage(body.type, body.image)) return invalid;
  try {
    if (registrationWindow(await loadConfig()) !== "open") return [403, { error: "Registration is not open." }];
    const result = await fetch(process.env.REGISTRATION_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: process.env.REGISTRATION_SCRIPT_KEY, fields, id: body.id, type: body.type, image: body.image }),
      signal: AbortSignal.timeout(25000),
    });
    if (result.ok && (await result.json()).saved === true) return [200, { saved: true }];
  } catch {
    // Google can return an HTML sign-in page or a timeout. Never expose upstream details.
  }
  return [502, { error: "We couldn't confirm your registration. Retry with the same details." }];
}
