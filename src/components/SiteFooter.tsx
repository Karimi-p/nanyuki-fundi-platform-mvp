import Link from "next/link";
import { type Lang, site } from "@/config/site";
import { getDict } from "@/lib/i18n";

export function SiteFooter({ lang, padForStickyBar = false }: { lang: Lang; padForStickyBar?: boolean }) {
  const t = getDict(lang);
  return (
    <footer className={`mt-auto bg-ink text-white on-blue ${padForStickyBar ? "pb-24 md:pb-0" : ""}`}>
      <div className="wrap grid gap-6 py-10 md:grid-cols-[1.2fr_1fr] md:items-start">
        <div className="grid gap-2">
          <p className="font-[family-name:var(--font-sign)] text-2xl font-extrabold [font-stretch:70%] [font-variation-settings:'wdth'_70]">
            {site.businessName}
          </p>
          <p className="max-w-[46ch] text-[0.95rem] text-white/80">{t.footer.disclaimer}</p>
        </div>
        <div className="grid gap-3 text-[0.95rem]">
          <p>
            <span className="font-bold">{t.footer.hours}:</span> {site.hours[lang]}
          </p>
          <p>
            <Link href={`/${lang}/join`} className="font-semibold text-yellow underline underline-offset-4">
              {t.footer.join}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
