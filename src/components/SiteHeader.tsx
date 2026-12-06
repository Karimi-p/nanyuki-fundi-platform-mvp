import Link from "next/link";
import { type Lang, site } from "@/config/site";
import { getDict } from "@/lib/i18n";

type Props = { lang: Lang; /** Current path without the language prefix, e.g. "/book". */ path: string };

export function SiteHeader({ lang, path }: Props) {
  const t = getDict(lang);
  const other: Lang = lang === "en" ? "sw" : "en";
  const home = `/${lang}`;
  return (
    <header className="border-b border-line bg-paper">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-yellow focus:px-3 focus:py-2 focus:font-bold"
      >
        {t.skip}
      </a>
      <div className="wrap flex min-h-16 items-center justify-between gap-3 py-2">
        <Link href={home} className="group flex items-baseline gap-2 text-blue no-underline">
          <span className="font-[family-name:var(--font-sign)] text-[1.6rem] leading-none font-extrabold [font-stretch:70%] [font-variation-settings:'wdth'_70]">
            {site.businessName}
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-5 text-[0.95rem] font-semibold lg:flex">
          <a className="hover:underline" href={`${home}#services`}>{t.nav.services}</a>
          <a className="hover:underline" href={`${home}#how`}>{t.nav.how}</a>
          <a className="hover:underline" href={`${home}#verified`}>{t.nav.trust}</a>
          <a className="hover:underline" href={`${home}#areas`}>{t.nav.areas}</a>
          <a className="hover:underline" href={`${home}#faq`}>{t.nav.faq}</a>
        </nav>
        <div className="flex items-center gap-2">
          {/* A full page load, so the html lang attribute updates too. */}
          <a
            href={`/${other}${path}`}
            hrefLang={other}
            lang={other}
            aria-label={t.switchToLabel}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-[0.95rem] font-bold text-blue shadow-[inset_0_0_0_2px_var(--color-blue)]"
          >
            {t.switchTo}
          </a>
          <Link href={`${home}/book`} className="btn btn-blue hidden min-h-11 py-2 text-[0.95rem] md:inline-flex">
            {t.cta.book}
          </Link>
        </div>
      </div>
    </header>
  );
}
