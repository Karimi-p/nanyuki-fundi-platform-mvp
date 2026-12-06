// No 0/O/1/I so references are easy to read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function randomChars(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

/** e.g. "NF-261206-K7QM": prefix, date in Nairobi time (YYMMDD), 4 random chars. */
export function makeReference(prefix: "NF" | "FA", now: Date = new Date()): string {
  const nairobi = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  const yy = String(nairobi.getUTCFullYear()).slice(2);
  const mm = String(nairobi.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(nairobi.getUTCDate()).padStart(2, "0");
  return `${prefix}-${yy}${mm}${dd}-${randomChars(4)}`;
}

export const REFERENCE_PATTERN = /^(NF|FA)-\d{6}-[2-9A-HJ-NP-Z]{4}$/;
