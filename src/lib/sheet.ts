import "server-only";
import { z } from "zod";
import { getDict } from "@/lib/i18n";
import { describeArea, describeWhen } from "@/lib/messages";
import { formatLocalPhone } from "@/lib/phone";
import type { Application, Booking, JobRow, JobUpdate } from "@/lib/validation";
import { jobRowSchema } from "@/lib/validation";

/**
 * Talks to the Google Apps Script web app in apps-script/Code.gs.
 * Every call is a POST with a JSON body carrying the shared secret.
 * The secret and URL stay on the server; the browser never sees them.
 */

export type SheetResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type Photo = { mimeType: "image/jpeg" | "image/png" | "image/webp"; base64: string };

function config() {
  const url = process.env.SHEET_ENDPOINT_URL?.trim();
  const secret = process.env.SHEET_SHARED_SECRET?.trim();
  if (!url || !secret) return null;
  if (!url.startsWith("https://script.google.com/")) return null;
  return { url, secret };
}

export function isSheetConfigured(): boolean {
  return config() !== null;
}

const responseSchema = z.object({ ok: z.boolean(), error: z.string().optional(), data: z.unknown().optional() });

async function call(action: string, payload: Record<string, unknown>): Promise<SheetResult<unknown>> {
  const cfg = config();
  if (!cfg) return { ok: false, error: "not_configured" };
  try {
    // text/plain avoids a CORS preflight on Google's side; Apps Script
    // answers POST with a 302 to googleusercontent.com, which fetch follows.
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, secret: cfg.secret, ...payload }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return { ok: false, error: `http_${res.status}` };
    const parsed = responseSchema.safeParse(await res.json());
    if (!parsed.success) return { ok: false, error: "bad_response" };
    if (!parsed.data.ok) return { ok: false, error: parsed.data.error ?? "rejected" };
    return { ok: true, data: parsed.data.data };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.name : "network" };
  }
}

/** Jobs are stored in English so the sheet reads the same whatever language the customer used. */
export async function saveJob(b: Booking, jobId: string, photo: Photo | null): Promise<SheetResult<unknown>> {
  const t = getDict("en");
  return call("createJob", {
    job: {
      jobId,
      customer: b.name,
      phone: formatLocalPhone(b.phone),
      service: t.services[b.service].name,
      area: describeArea(b.area, b.landmark, "en"),
      when: describeWhen(b.date, b.time, "en"),
      description: b.description,
      language: b.lang,
    },
    photo,
  });
}

export async function saveApplication(a: Application, ref: string): Promise<SheetResult<unknown>> {
  const t = getDict("en");
  return call("createApplication", {
    application: {
      ref,
      name: a.name,
      phone: formatLocalPhone(a.phone),
      trades: a.trades.map((s) => t.services[s].name).join(", "),
      area: a.area,
      years: a.years,
      hasId: a.hasId === "yes" ? "Yes" : "No",
      reference: a.reference,
      notes: a.notes,
    },
  });
}

export async function listJobs(limit = 100): Promise<SheetResult<JobRow[]>> {
  const res = await call("listJobs", { limit });
  if (!res.ok) return res;
  const parsed = z.array(jobRowSchema).safeParse(res.data);
  if (!parsed.success) return { ok: false, error: "bad_rows" };
  return { ok: true, data: parsed.data };
}

export async function updateJob(update: JobUpdate): Promise<SheetResult<unknown>> {
  return call("updateJob", { update });
}
