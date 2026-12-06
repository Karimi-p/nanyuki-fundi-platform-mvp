import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const OPS_COOKIE = "nf_ops";
const SESSION_HOURS = 12;

function passphrase(): string | null {
  const p = process.env.OPS_PASSPHRASE;
  // Refuse weak passphrases outright rather than protect jobs with "1234".
  return p && p.length >= 12 ? p : null;
}

export function isOpsEnabled(): boolean {
  return passphrase() !== null;
}

function safeEqual(a: string, b: string): boolean {
  // Hash both sides so lengths match and timing does not leak length.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPassphrase(input: string): boolean {
  const p = passphrase();
  return p !== null && safeEqual(input, p);
}

function sign(expires: number, key: string): string {
  return createHmac("sha256", `ops-session:${key}`).update(String(expires)).digest("base64url");
}

export function makeSessionValue(now: number = Date.now()): string | null {
  const p = passphrase();
  if (!p) return null;
  const expires = now + SESSION_HOURS * 60 * 60 * 1000;
  return `${expires}.${sign(expires, p)}`;
}

/** Valid if signed with the current passphrase and not expired. Changing the passphrase logs everyone out. */
export function verifySessionValue(value: string | undefined, now: number = Date.now()): boolean {
  const p = passphrase();
  if (!p || !value) return false;
  const [exp, sig] = value.split(".");
  const expires = Number(exp);
  if (!sig || !Number.isFinite(expires) || expires <= now) return false;
  return safeEqual(sig, sign(expires, p));
}

export async function isOpsSession(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionValue(jar.get(OPS_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/ops",
  maxAge: SESSION_HOURS * 60 * 60,
};
