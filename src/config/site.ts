/**
 * Everything Karimi edits lives in this one file:
 * business details, the price guide, the areas list and opening hours.
 *
 * Prices: set `fromKes` to a number (e.g. 1500) to show "from KES 1,500".
 * Leave it as `null` and the site shows "Price on request" instead.
 * All prices are shown as estimates; the fundi confirms the final price
 * before starting work.
 */

export type Lang = "en" | "sw";
export type Bilingual = { en: string; sw: string };

export const SERVICE_SLUGS = [
  "tv-mounting",
  "plumbing",
  "electrical",
  "internet-tv-setup",
] as const;
export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export type PriceItem = { label: Bilingual; fromKes: number | null };

export const site = {
  businessName: "Nanyuki Fundi",

  /**
   * Business WhatsApp number in international format, digits only,
   * e.g. "254712345678". Leave empty until the number is ready: bookings
   * still save to the sheet, and the site hides WhatsApp buttons.
   */
  whatsappNumber: "",

  /** Shown in the footer and FAQ. Edit to match when you answer messages. */
  hours: {
    en: "Monday to Saturday, 8am to 6pm",
    sw: "Jumatatu hadi Jumamosi, saa mbili asubuhi hadi saa kumi na mbili jioni",
  } satisfies Bilingual,

  /** Areas covered. Add, remove or reorder freely. */
  areas: [
    "Nanyuki town",
    "Likii",
    "Majengo",
    "Snake Park",
    "Nkando",
    "Mukima",
    "Kanyoni",
    "Burguret",
    "Naro Moru",
    "Timau",
  ],

  /** Price guide per service. Replace each `null` with a KES amount. */
  prices: {
    "tv-mounting": [
      { label: { en: "TV up to 43 inch, fixed bracket", sw: "TV hadi inchi 43, bracket ya kawaida" }, fromKes: null },
      { label: { en: "TV 50 to 65 inch", sw: "TV inchi 50 hadi 65" }, fromKes: null },
      { label: { en: "Hide cables in trunking", sw: "Kuficha nyaya kwenye trunking" }, fromKes: null },
    ],
    plumbing: [
      { label: { en: "Fix a leaking tap or pipe", sw: "Kurekebisha bomba au paipu inayovuja" }, fromKes: null },
      { label: { en: "Toilet cistern repair", sw: "Kurekebisha tanki la choo" }, fromKes: null },
      { label: { en: "Unblock a sink or drain", sw: "Kuzibua sinki au mfereji" }, fromKes: null },
    ],
    electrical: [
      { label: { en: "Replace a socket or switch", sw: "Kubadilisha soketi au swichi" }, fromKes: null },
      { label: { en: "Fit a light or ceiling fitting", sw: "Kuweka taa" }, fromKes: null },
      { label: { en: "Find and fix a fault", sw: "Kutafuta na kurekebisha hitilafu" }, fromKes: null },
    ],
    "internet-tv-setup": [
      { label: { en: "Wi-Fi router setup", sw: "Kuweka router ya Wi-Fi" }, fromKes: null },
      { label: { en: "DStv or GOtv dish/aerial install", sw: "Kuweka dish au antena ya DStv au GOtv" }, fromKes: null },
      { label: { en: "Starlink kit mounting and setup", sw: "Kufunga na kuweka Starlink" }, fromKes: null },
    ],
  } as Record<ServiceSlug, readonly PriceItem[]>,
} as const;

export function isServiceSlug(value: string): value is ServiceSlug {
  return (SERVICE_SLUGS as readonly string[]).includes(value);
}

/**
 * The business WhatsApp number, or null if it is not set yet.
 * BUSINESS_WHATSAPP_NUMBER (env, optional) overrides the value above,
 * which is handy for a staging copy. Server-side only.
 */
export function businessWhatsApp(): string | null {
  const fromEnv = (typeof process !== "undefined" ? process.env.BUSINESS_WHATSAPP_NUMBER : undefined)?.trim();
  const n: string = fromEnv || site.whatsappNumber;
  return /^254\d{9}$/.test(n) ? n : null;
}
