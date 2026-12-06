import { type Lang, type ServiceSlug, site } from "@/config/site";
import { formatKes, getDict } from "@/lib/i18n";

/** Lowest "from" price for a service, or null if none are filled in yet. */
export function lowestPrice(slug: ServiceSlug): number | null {
  const amounts = site.prices[slug].map((p) => p.fromKes).filter((n): n is number => typeof n === "number");
  return amounts.length ? Math.min(...amounts) : null;
}

export function priceLabel(amount: number | null, lang: Lang): string {
  const t = getDict(lang);
  return amount === null ? t.price.onRequest : t.price.from(formatKes(amount));
}
