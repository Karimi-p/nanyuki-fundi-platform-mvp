import type { Lang } from "@/config/site";
import { en, type Dict } from "./en";
import { sw } from "./sw";

export type { Dict };
export const LANGS = ["en", "sw"] as const satisfies readonly Lang[];

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

export function getDict(lang: Lang): Dict {
  return lang === "sw" ? sw : en;
}

export function formatKes(amount: number): string {
  return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
