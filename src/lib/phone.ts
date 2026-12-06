/**
 * Kenyan mobile numbers. Accepts the ways people actually type them:
 * 0712 345 678, 0112345678, +254712345678, 254712345678, 712345678.
 * Returns the international form without "+" (e.g. "254712345678"),
 * or null if it is not a valid Kenyan mobile number.
 */
export function normalizeKenyanPhone(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, "").replace(/^\+/, "");
  if (!/^\d+$/.test(digits)) return null;

  let local: string;
  if (digits.startsWith("254") && digits.length === 12) local = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 10) local = digits.slice(1);
  else if (digits.length === 9) local = digits;
  else return null;

  // Safaricom, Airtel and Telkom mobile ranges start with 7 or 1.
  if (!/^[17]\d{8}$/.test(local)) return null;
  return `254${local}`;
}

/** "254712345678" -> "0712 345 678" for display in messages. */
export function formatLocalPhone(international: string): string {
  const local = `0${international.slice(3)}`;
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
}

/** Pulls the first Kenyan mobile number out of free text, e.g. "Otieno 0712 345 678". */
export function extractKenyanPhone(text: string): string | null {
  const matches = text.match(/(\+?254|0)?[17](?:[\s-]?\d){8}/g) ?? [];
  for (const m of matches) {
    const n = normalizeKenyanPhone(m);
    if (n) return n;
  }
  return null;
}
