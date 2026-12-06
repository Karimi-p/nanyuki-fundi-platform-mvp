import type { Metadata } from "next";
import Link from "next/link";
import { SERVICE_SLUGS, businessWhatsApp, site } from "@/config/site";
import { CheckIcon, PinIcon, PlusIcon, ServiceIcon } from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StickyCta } from "@/components/StickyCta";
import { getDict } from "@/lib/i18n";
import { langFrom } from "@/lib/page";
import { formatLocalPhone } from "@/lib/phone";
import { lowestPrice, priceLabel } from "@/lib/prices";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = getDict(lang);
  return {
    title: { absolute: `${site.businessName}: ${t.hero.title}` },
    description: t.hero.lede,
    alternates: { languages: { en: "/en", sw: "/sw" } },
  };
}

export default async function Home({ params }: Props) {
  const lang = await langFrom(params);
  const t = getDict(lang);
  const wa = businessWhatsApp();
  const book = `/${lang}/book`;

  return (
    <>
      <SiteHeader lang={lang} path="" />
      <main id="main">
        {/* Hero: the sign board, then straight into picking a service. */}
        <section className="wrap grid gap-6 pt-5 pb-10 md:grid-cols-[1.1fr_1fr] md:items-start md:gap-10 md:pt-10 md:pb-14">
          <div className="grid gap-5">
            <div className="sign">
              <h1 className="sign-title">{t.hero.title}</h1>
              {wa && (
                <p className="sign-strip">
                  <span className="text-yellow">{t.hero.signCall}</span>
                  <span>{formatLocalPhone(wa)}</span>
                </p>
              )}
            </div>
            <p className="max-w-[58ch] text-[1.075rem] text-muted">{t.hero.lede}</p>
          </div>

          <div id="services" className="grid gap-3">
            <h2 className="text-[1.6rem] md:text-[1.9rem]">{t.hero.pick}</h2>
            <ul className="grid gap-2.5">
              {SERVICE_SLUGS.map((slug) => {
                const s = t.services[slug];
                return (
                  <li key={slug}>
                    <Link
                      href={`/${lang}/services/${slug}`}
                      className="group grid grid-cols-[auto_1fr] items-center gap-x-3.5 gap-y-0.5 rounded-lg border-2 border-line bg-white p-3.5 no-underline hover:border-blue"
                    >
                      <span className="row-span-2 grid size-12 place-items-center rounded-md bg-sky text-blue">
                        <ServiceIcon slug={slug} className="size-7" />
                      </span>
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="text-[1.1rem] font-bold text-ink group-hover:underline">{s.name}</span>
                        <span className="text-[0.92rem] font-semibold text-blue">
                          {priceLabel(lowestPrice(slug), lang)}
                        </span>
                      </span>
                      <span className="text-[0.95rem] text-muted">{s.short}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="text-[0.9rem] text-muted">{t.price.estimateNote}</p>
            <Link href={book} className="btn btn-blue mt-1 hidden md:inline-flex md:justify-self-start">
              {t.cta.book}
            </Link>
          </div>
        </section>

        {/* A real sequence, so it is numbered. */}
        <section id="how" className="border-y border-line bg-white">
          <div className="wrap py-12 md:py-16">
            <h2 className="max-w-[20ch]">{t.how.title}</h2>
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-5">
              {t.how.steps.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[auto_1fr] content-start gap-x-4 lg:grid-cols-1 lg:gap-y-3">
                  <span
                    aria-hidden
                    className="grid size-12 place-items-center rounded-md bg-yellow font-[family-name:var(--font-sign)] text-[1.9rem] font-extrabold text-blue [font-stretch:70%] [font-variation-settings:'wdth'_70]"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3>{step.title}</h3>
                    <p className="mt-1.5 text-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The policy behind the word "verified". */}
        <section id="verified" className="on-blue bg-blue text-white">
          <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr] md:py-16">
            <div>
              <h2 className="max-w-[18ch]">{t.trust.title}</h2>
              <p className="mt-3 max-w-[52ch] text-white/85">{t.trust.lede}</p>
              <ul className="mt-8 grid gap-6">
                {t.trust.checks.map((c) => (
                  <li key={c.title} className="grid grid-cols-[auto_1fr] gap-4">
                    <span className="grid size-10 place-items-center rounded-full bg-yellow text-blue">
                      <CheckIcon className="size-6" />
                    </span>
                    <div>
                      <h3>{c.title}</h3>
                      <p className="mt-1 max-w-[52ch] text-white/85">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="self-start rounded-lg bg-blue-deep p-5 md:mt-14">
              <h3>{t.trust.safetyTitle}</h3>
              <ul className="mt-3 grid gap-2.5 text-white/90">
                {t.trust.safety.map((line) => (
                  <li key={line} className="grid grid-cols-[auto_1fr] gap-2.5">
                    <span aria-hidden className="mt-2.5 size-2 rounded-full bg-yellow" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="areas" className="wrap py-12 md:py-16">
          <h2>{t.areas.title}</h2>
          <p className="mt-3 text-muted">{t.areas.lede}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {site.areas.map((area) => (
              <li
                key={area}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-line bg-white px-3.5 py-1.5 font-semibold"
              >
                <PinIcon className="size-4 text-blue" />
                {area}
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-[60ch] text-muted">{t.areas.outside}</p>
        </section>

        <section id="faq" className="border-t border-line bg-white">
          <div className="wrap faq py-12 md:py-16">
            <h2>{t.faq.title}</h2>
            <div className="mt-6 max-w-3xl divide-y-2 divide-sky border-y-2 border-sky">
              {t.faq.items.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex min-h-14 items-center justify-between gap-4 py-3 text-[1.08rem] font-bold">
                    <span>{item.q}</span>
                    <PlusIcon className="faq-mark size-5 flex-none text-blue" />
                  </summary>
                  <p className="max-w-[62ch] pb-5 text-muted">
                    {item.a.replace("{hours}", site.hours[lang])}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="wrap py-12">
          <div className="grid gap-4 rounded-lg bg-yellow-soft p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8">
            <div>
              <h2 className="text-[1.75rem] md:text-[2rem]">{t.join.title}</h2>
              <p className="mt-2 max-w-[56ch]">{t.join.lede}</p>
            </div>
            <Link href={`/${lang}/join`} className="btn btn-ghost justify-self-start bg-white">
              {t.cta.join}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} padForStickyBar />
      <StickyCta href={book} label={t.cta.book} />
    </>
  );
}
