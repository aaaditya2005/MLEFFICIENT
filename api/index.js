import { register, sheetsConfigured } from "../registration.js";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const cookieName = "ml_efficient_admin";
const configBlobName = "ml-efficient-site-config.json";

function send(response, status, value, extraHeaders = {}) {
  response.status(status);
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  for (const [name, headerValue] of Object.entries(extraHeaders)) {
    response.setHeader(name, headerValue);
  }
  response.end(JSON.stringify(value));
}

function readBody(request, limit = 2_000_000) {
  if (request.body !== undefined) return typeof request.body === "string" ? JSON.parse(request.body) : request.body;
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      if (body.length > limit) return;
      body += chunk;
      if (body.length > limit) reject(new Error("Request body too large"));
    });
    request.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    request.on("error", reject);
  });
}

function sign(value, secret) {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

function adminCookie(request) {
  const cookies = Object.fromEntries((request.headers.cookie || "").split(";").map((part) => {
    const separator = part.indexOf("=");
    return separator === -1 ? [part.trim(), ""] : [part.slice(0, separator).trim(), part.slice(separator + 1).trim()];
  }));
  return cookies[cookieName];
}

function isAuthenticated(request) {
  const secret = process.env.SESSION_SECRET;
  const token = adminCookie(request);
  if (!secret || !token) return false;
  const separator = token.lastIndexOf(".");
  if (separator === -1) return false;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  try {
    const validSignature = crypto.timingSafeEqual(Buffer.from(sign(payload, secret)), Buffer.from(signature));
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return validSignature && decoded.admin === true && decoded.expiresAt > Date.now();
  } catch {
    return false;
  }
}

async function loadStoredConfig() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return {};

  const listUrl = new URL("https://blob.vercel-storage.com/");
  listUrl.searchParams.set("prefix", configBlobName);
  const listResponse = await fetch(listUrl, {
    headers: { Authorization: `Bearer ${token}`, "x-api-version": "7" },
  });
  if (!listResponse.ok) throw new Error("Unable to read event config from Blob storage");
  const { blobs = [] } = await listResponse.json();
  const configBlob = blobs
    .filter((blob) => blob.pathname.startsWith(configBlobName))
    .sort((left, right) => new Date(right.uploadedAt).getTime() - new Date(left.uploadedAt).getTime())[0];
  if (!configBlob) return {};

  const configResponse = await fetch(configBlob.url);
  if (!configResponse.ok) throw new Error("Unable to download event config from Blob storage");
  return configResponse.json();
}

async function saveStoredConfig(config) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return false;

  const saveResponse = await fetch(`https://blob.vercel-storage.com/${configBlobName}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "x-api-version": "7",
      "x-content-type": "application/json",
      "x-add-random-suffix": "1",
    },
    body: JSON.stringify(config),
  });
  if (!saveResponse.ok) throw new Error("Unable to save event config to Blob storage");
  return true;
}

export default async function handler(request, response) {
  const url = new URL(request.url, "http://localhost");
  const path = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "") || "root";

  if (path === "register" && request.method === "POST") {
    try {
      const [status, result] = await register(await readBody(request, 4_400_000), loadStoredConfig);
      return send(response, status, result);
    } catch {
      return send(response, 400, { error: "Check your details and screenshot size." });
    }
  }

  if (path === "config" && request.method === "GET") {
    try {
      return send(response, 200, { ...await loadStoredConfig(), sheetsConfigured: sheetsConfigured() });
    } catch {
      return send(response, 503, { error: "Event configuration storage is unavailable." });
    }
  }

  if (path === "auth/me" && request.method === "GET") {
    return isAuthenticated(request)
      ? send(response, 200, { authenticated: true })
      : send(response, 401, { authenticated: false });
  }

  if (path === "auth/login" && request.method === "POST") {
    try {
      const body = await readBody(request);
      const passwordHash = process.env.ADMIN_PASSWORD_HASH;
      const validUsername = body.username === (process.env.ADMIN_USERNAME || "admin");
      const validPassword = passwordHash && typeof body.password === "string" && await bcrypt.compare(body.password, passwordHash);
      if (!validUsername || !validPassword) return send(response, 401, { error: "Incorrect credentials" });

      const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
      const payload = Buffer.from(JSON.stringify({ admin: true, expiresAt })).toString("base64url");
      const token = `${payload}.${sign(payload, process.env.SESSION_SECRET || "")}`;
      return send(response, 200, { authenticated: true }, {
        "Set-Cookie": `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`,
      });
    } catch (error) {
      return send(response, 400, { error: error.message });
    }
  }

  if (path === "auth/logout" && request.method === "POST") {
    return send(response, 204, undefined, {
      "Set-Cookie": `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
    });
  }

  if (path === "config" && request.method === "PUT") {
    if (!isAuthenticated(request)) return send(response, 401, { error: "Authentication required" });
    try {
      const config = await readBody(request);
      if (!await saveStoredConfig(config)) {
        return send(response, 503, { error: "Persistent configuration storage is not configured." });
      }
      return send(response, 200, { saved: true });
    } catch (error) {
      return send(response, 503, { error: error.message });
    }
  }

  return send(response, 404, { error: "Not found" });
}
