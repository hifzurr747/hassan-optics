import { NextResponse } from "next/server";

export const ADMIN_COOKIE_NAME = "admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    `${process.env.ADMIN_USERNAME || "hassan_admin"}:${process.env.ADMIN_PASSWORD || ""}:${process.env.TURSO_AUTH_TOKEN || "hassan-optics-local-secret-v1"}`
  );
}

async function hmacSha256Hex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createAdminSessionToken(username: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${username}|${exp}`;
  const sig = await hmacSha256Hex(payload, getSigningSecret());
  return `${encodeURIComponent(username)}.${exp}.${sig}`;
}

export async function verifyAdminSessionToken(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [encodedUser, expStr, providedSig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  let username = "";
  try {
    username = decodeURIComponent(encodedUser);
  } catch {
    return false;
  }

  const expectedSig = await hmacSha256Hex(`${username}|${exp}`, getSigningSecret());
  return timingSafeEqualStr(providedSig, expectedSig);
}

function readCookieFromHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const k = pair.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function requireAdminApiAuth(request: Request): Promise<NextResponse | null> {
  const token = readCookieFromHeader(request.headers.get("cookie"), ADMIN_COOKIE_NAME);
  const valid = await verifyAdminSessionToken(token);
  if (!valid) {
    return NextResponse.json(
      { error: "Unauthorized admin request. Please sign in again." },
      { status: 401 }
    );
  }
  return null;
}

export async function createOrderReceiptToken(orderId: string): Promise<string> {
  const full = await hmacSha256Hex(`receipt:${orderId.toUpperCase()}`, getSigningSecret());
  return full.slice(0, 24);
}

export async function verifyOrderReceiptToken(
  orderId: string,
  token?: string | null
): Promise<boolean> {
  if (!token) return false;
  const expected = await createOrderReceiptToken(orderId);
  return timingSafeEqualStr(token, expected);
}
