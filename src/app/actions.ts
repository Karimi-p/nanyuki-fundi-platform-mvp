"use server";

import { headers } from "next/headers";
import { businessWhatsApp } from "@/config/site";
import { makeReference } from "@/lib/ids";
import { buildApplicationMessage, buildBookingMessage, whatsappLink } from "@/lib/messages";
import { applicationLimiter, bookingLimiter, clientIp } from "@/lib/rateLimit";
import { type Photo, isSheetConfigured, saveApplication, saveJob } from "@/lib/sheet";
import {
  type ErrorKey,
  applicationInput,
  applicationSchema,
  bookingInput,
  bookingSchema,
  fieldErrors,
} from "@/lib/validation";

type FormErrorKey = "rate_limited" | "server" | "fix_fields";

export type BookingState =
  | { status: "idle" }
  | { status: "error"; errors: Record<string, ErrorKey>; formError: FormErrorKey }
  | { status: "ok"; jobId: string; whatsappUrl: string | null; hasPhoto: boolean };

export type ApplicationState =
  | { status: "idle" }
  | { status: "error"; errors: Record<string, ErrorKey>; formError: FormErrorKey }
  | { status: "ok"; ref: string; saved: boolean; whatsappUrl: string | null };

const MAX_PHOTO_BYTES = 1_500_000;

/** Honeypot: a field humans never see. Bots that fill it get a quiet fake success. */
function isBot(fd: FormData): boolean {
  const v = fd.get("company");
  return typeof v === "string" && v.length > 0;
}

async function readPhoto(value: FormDataEntryValue | null): Promise<Photo | null | "invalid"> {
  if (!(value instanceof File) || value.size === 0) return null;
  if (value.size > MAX_PHOTO_BYTES) return "invalid";
  const bytes = new Uint8Array(await value.arrayBuffer());
  // Trust the file's first bytes, not its declared type.
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp =
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  const mimeType = isJpeg ? "image/jpeg" : isPng ? "image/png" : isWebp ? "image/webp" : null;
  if (!mimeType) return "invalid";
  return { mimeType, base64: Buffer.from(bytes).toString("base64") };
}

export async function submitBooking(_prev: BookingState, fd: FormData): Promise<BookingState> {
  if (isBot(fd)) return { status: "ok", jobId: makeReference("NF"), whatsappUrl: null, hasPhoto: false };

  const parsed = bookingSchema().safeParse(bookingInput(fd));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), formError: "fix_fields" };

  // Count only complete submissions, so someone fixing typos is not locked out.
  const h = await headers();
  if (!bookingLimiter.hit(clientIp(h))) return { status: "error", errors: {}, formError: "rate_limited" };

  const photo = await readPhoto(fd.get("photo"));
  if (photo === "invalid") return { status: "error", errors: { photo: "photo_invalid" }, formError: "fix_fields" };

  const booking = parsed.data;
  const jobId = makeReference("NF");
  const wa = businessWhatsApp();
  const whatsappUrl = wa ? whatsappLink(wa, buildBookingMessage(booking, jobId, photo !== null)) : null;

  let saved = false;
  if (isSheetConfigured()) {
    const res = await saveJob(booking, jobId, photo);
    saved = res.ok;
    if (!res.ok) console.error(`[booking] sheet save failed for ${jobId}: ${res.error}`);
  } else {
    console.warn(`[booking] SHEET_ENDPOINT_URL not set; ${jobId} goes to WhatsApp only`);
  }

  // With no sheet and no WhatsApp number the request would vanish: say so.
  if (!saved && !whatsappUrl) return { status: "error", errors: {}, formError: "server" };

  return { status: "ok", jobId, whatsappUrl, hasPhoto: photo !== null };
}

export async function submitApplication(_prev: ApplicationState, fd: FormData): Promise<ApplicationState> {
  if (isBot(fd)) return { status: "ok", ref: makeReference("FA"), saved: true, whatsappUrl: null };

  const parsed = applicationSchema.safeParse(applicationInput(fd));
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), formError: "fix_fields" };

  // Count only complete submissions, so someone fixing typos is not locked out.
  const h = await headers();
  if (!applicationLimiter.hit(clientIp(h))) return { status: "error", errors: {}, formError: "rate_limited" };

  const application = parsed.data;
  const ref = makeReference("FA");

  let saved = false;
  if (isSheetConfigured()) {
    const res = await saveApplication(application, ref);
    saved = res.ok;
    if (!res.ok) console.error(`[application] sheet save failed for ${ref}: ${res.error}`);
  }

  const wa = businessWhatsApp();
  const whatsappUrl = !saved && wa ? whatsappLink(wa, buildApplicationMessage(application, ref)) : null;
  if (!saved && !whatsappUrl) return { status: "error", errors: {}, formError: "server" };

  return { status: "ok", ref, saved, whatsappUrl };
}
