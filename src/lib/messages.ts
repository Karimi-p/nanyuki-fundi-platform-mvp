import type { Lang } from "@/config/site";
import { getDict } from "@/lib/i18n";
import { formatLocalPhone } from "@/lib/phone";
import type { Application, Booking, JobRow, TimeWindow } from "@/lib/validation";
import { AREA_OTHER } from "@/lib/validation";

const WA_MAX_TEXT = 1800;

/** wa.me link. `number` is international digits only, e.g. 254712345678. */
export function whatsappLink(number: string, text: string): string {
  const digits = number.replace(/\D/g, "");
  const body = text.length > WA_MAX_TEXT ? `${text.slice(0, WA_MAX_TEXT - 1)}…` : text;
  return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
}

/** "2026-12-12" -> "Sat 12 Dec 2026" / "Jumamosi 12 Des 2026". */
export function formatDate(isoDate: string, lang: Lang): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  const t = getDict(lang);
  return `${t.days[d.getUTCDay()]} ${d.getUTCDate()} ${t.months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function describeWhen(date: string, time: TimeWindow, lang: Lang): string {
  return `${formatDate(date, lang)}, ${getDict(lang).book.timeOptions[time]}`;
}

export function describeArea(area: string, landmark: string, lang: Lang): string {
  const name = area === AREA_OTHER ? getDict(lang).book.areaOther.split(" (")[0] : area;
  return landmark ? `${name}, ${landmark}` : name;
}

/** Collapse whitespace so a pasted essay cannot break the message layout. */
function oneLine(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/** Message the customer sends to the business number. */
export function buildBookingMessage(b: Booking, jobId: string, hasPhoto: boolean): string {
  const t = getDict(b.lang);
  const lines = [
    t.msg.bookingIntro,
    "",
    `${t.msg.ref}: ${jobId}`,
    `${t.msg.service}: ${t.services[b.service].name}`,
    `${t.msg.area}: ${oneLine(describeArea(b.area, b.landmark, b.lang))}`,
    `${t.msg.when}: ${describeWhen(b.date, b.time, b.lang)}`,
    `${t.msg.details}: ${oneLine(b.description)}`,
    "",
    `${t.msg.name}: ${oneLine(b.name)}`,
    `${t.msg.phone}: ${formatLocalPhone(b.phone)}`,
  ];
  if (hasPhoto) lines.push("", t.msg.photo);
  return lines.join("\n");
}

/** Fallback message when the sheet is not connected: fundi sends application on WhatsApp. */
export function buildApplicationMessage(a: Application, ref: string): string {
  const t = getDict(a.lang);
  const lines = [
    t.msg.applicationIntro,
    "",
    `Ref: ${ref}`,
    `${t.msg.name}: ${oneLine(a.name)}`,
    `${t.msg.phone}: ${formatLocalPhone(a.phone)}`,
    `${t.msg.trades}: ${a.trades.map((s) => t.services[s].name).join(", ")}`,
    `${t.msg.area}: ${a.area}`,
    `${t.msg.years}: ${a.years}`,
    `${t.msg.hasId}: ${a.hasId === "yes" ? t.join.yes : t.join.no}`,
  ];
  if (a.reference) lines.push(`${t.msg.reference}: ${oneLine(a.reference)}`);
  if (a.notes) lines.push(`${t.msg.notes}: ${oneLine(a.notes)}`);
  return lines.join("\n");
}

/**
 * Message the ops person sends to the assigned fundi. Written in Swahili
 * and English, since fundis read either. Includes the customer's phone so
 * the fundi can call ahead.
 */
export function buildFundiJobMessage(job: JobRow): string {
  const lines = [
    `Kazi mpya / New job: ${job.jobId}`,
    "",
    `Huduma / Service: ${oneLine(job.service)}`,
    `Eneo / Area: ${oneLine(job.area)}`,
    `Lini / When: ${oneLine(job.when)}`,
    `Maelezo / Details: ${oneLine(job.description)}`,
    "",
    `Mteja / Customer: ${oneLine(job.customer)}`,
    `Simu / Phone: ${oneLine(job.phone)}`,
  ];
  if (job.price) lines.push(`Bei iliyokadiriwa / Estimate: KES ${oneLine(job.price)}`);
  lines.push(
    "",
    "Mpigie mteja kabla ya kwenda. Kubalianeni bei kabla ya kuanza. Malipo ni M-Pesa kazi ikiisha.",
    "Call the customer before going. Agree the price before starting. Payment is by M-Pesa when the job is done.",
    "",
    "Jibu NDIYO kukubali kazi hii. / Reply YES to accept this job.",
  );
  return lines.join("\n");
}
