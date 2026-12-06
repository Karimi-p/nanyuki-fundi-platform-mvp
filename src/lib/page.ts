import { notFound } from "next/navigation";
import type { Lang } from "@/config/site";
import { isLang } from "@/lib/i18n";

/** Validates the [lang] segment; anything other than en/sw is a 404. */
export async function langFrom(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}
