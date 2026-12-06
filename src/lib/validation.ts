import { z } from "zod";
import { SERVICE_SLUGS, site } from "@/config/site";
import { normalizeKenyanPhone } from "@/lib/phone";

/**
 * Error messages are keys, not sentences: the form looks them up in the
 * current language's dictionary (see `errors` in src/lib/i18n).
 */
export type ErrorKey =
  | "required"
  | "too_short"
  | "too_long"
  | "phone_invalid"
  | "service_invalid"
  | "area_invalid"
  | "date_invalid"
  | "date_out_of_range"
  | "time_invalid"
  | "trades_required"
  | "years_invalid"
  | "choice_invalid"
  | "photo_invalid";

export const TIME_WINDOWS = ["morning", "afternoon", "evening", "any"] as const;
export type TimeWindow = (typeof TIME_WINDOWS)[number];

export const AREA_OTHER = "Other";
export const BOOKING_WINDOW_DAYS = 60;

const e = (key: ErrorKey) => ({ error: key });

const text = (min: number, max: number) =>
  z
    .string(e("required"))
    .trim()
    .min(1, e("required"))
    .min(min, e("too_short"))
    .max(max, e("too_long"));

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, e("too_long"))
    .optional()
    .transform((v) => v ?? "");

const phone = z
  .string(e("required"))
  .trim()
  .min(1, e("required"))
  .transform((v, ctx) => {
    const n = normalizeKenyanPhone(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "phone_invalid" });
      return z.NEVER;
    }
    return n;
  });

const area = z
  .string(e("required"))
  .min(1, e("required"))
  .refine((v) => v === AREA_OTHER || (site.areas as readonly string[]).includes(v), e("area_invalid"));

/** Today's date in Nairobi as YYYY-MM-DD. */
export function nairobiToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function isRealDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso;
}

export function bookingSchema(now: Date = new Date()) {
  const today = nairobiToday(now);
  const last = addDays(today, BOOKING_WINDOW_DAYS);
  return z.object({
    service: z.enum(SERVICE_SLUGS, e("service_invalid")),
    area,
    landmark: optionalText(120),
    date: z
      .string(e("required"))
      .min(1, e("required"))
      .refine(isRealDate, e("date_invalid"))
      .refine((v) => v >= today && v <= last, e("date_out_of_range")),
    time: z.enum(TIME_WINDOWS, e("time_invalid")),
    description: text(10, 600),
    name: text(2, 60),
    phone,
    lang: z.enum(["en", "sw"]).catch("en"),
  });
}
export type Booking = z.output<ReturnType<typeof bookingSchema>>;

export const applicationSchema = z.object({
  name: text(2, 60),
  phone,
  trades: z.array(z.enum(SERVICE_SLUGS, e("service_invalid"))).min(1, e("trades_required")).max(SERVICE_SLUGS.length),
  area,
  years: z.coerce
    .number(e("years_invalid"))
    .int(e("years_invalid"))
    .min(0, e("years_invalid"))
    .max(50, e("years_invalid")),
  hasId: z.enum(["yes", "no"], e("choice_invalid")),
  reference: optionalText(120),
  notes: optionalText(600),
  lang: z.enum(["en", "sw"]).catch("en"),
});
export type Application = z.output<typeof applicationSchema>;

export const JOB_STATUSES = ["New", "Confirmed", "Assigned", "Done", "Cancelled"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const jobUpdateSchema = z.object({
  jobId: z.string().regex(/^NF-\d{6}-[2-9A-HJ-NP-Z]{4}$/),
  status: z.enum(JOB_STATUSES),
  assignedFundi: optionalText(80),
  price: z
    .string()
    .trim()
    .regex(/^\d{0,7}$/, e("choice_invalid"))
    .optional()
    .transform((v) => v ?? ""),
  paid: z.enum(["Yes", "No"]),
});
export type JobUpdate = z.output<typeof jobUpdateSchema>;

/** What the sheet sends back for each job row. Unknown/odd values are tolerated. */
export const jobRowSchema = z.object({
  jobId: z.coerce.string(),
  timestamp: z.coerce.string(),
  customer: z.coerce.string(),
  phone: z.coerce.string(),
  service: z.coerce.string(),
  area: z.coerce.string(),
  when: z.coerce.string(),
  description: z.coerce.string(),
  status: z.coerce.string(),
  assignedFundi: z.coerce.string(),
  price: z.coerce.string(),
  paid: z.coerce.string(),
  photo: z.coerce.string().optional().default(""),
});
export type JobRow = z.output<typeof jobRowSchema>;

/** Flattens zod issues into { field: errorKey }, first issue per field wins. */
export function fieldErrors(error: z.ZodError): Record<string, ErrorKey> {
  const out: Record<string, ErrorKey> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!out[field]) out[field] = issue.message as ErrorKey;
  }
  return out;
}

/** Reads a FormData into a plain object for the booking schema. */
export function bookingInput(fd: FormData) {
  const get = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    service: get("service"),
    area: get("area"),
    landmark: get("landmark"),
    date: get("date"),
    time: get("time"),
    description: get("description"),
    name: get("name"),
    phone: get("phone"),
    lang: get("lang"),
  };
}

export function applicationInput(fd: FormData) {
  const get = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : undefined;
  };
  return {
    name: get("name"),
    phone: get("phone"),
    trades: fd.getAll("trades").filter((v): v is string => typeof v === "string"),
    area: get("area"),
    years: get("years"),
    hasId: get("hasId"),
    reference: get("reference"),
    notes: get("notes"),
    lang: get("lang"),
  };
}
