import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICE_SLUGS, type ServiceSlug, isServiceSlug, site } from "@/config/site";
import { CheckIcon, ServiceIcon } from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StickyCta } from "@/components/StickyCta";
import { getDict } from "@/lib/i18n";
import { langFrom } from "@/lib/page";
import { priceLabel } from "@/lib/prices";

type Props = { params: Promise<{ lang: string; slug: string }> };

async function resolve(params: Props["params"]): Promise<{ lang: "en" | "sw"; slug: ServiceSlug }> {
  const lang = await langFrom(params);
  const { slug } = await params;
  if (!isServiceSlug(slug)) notFound();
  return { lang, slug };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await resolve(params);
  const s = getDict(lang).services[slug];
  return {
    title: s.name,
    description: s.intro,
    alternates: { languages: { en: `/en/services/${slug}`, sw: `/sw/services/${slug}` } },
  };
}

export default async function ServicePage({ params }: Props) {
  const { lang, slug } = await resolve(params);
  const t = getDict(lang);
  const s = t.services[slug];
  const book = `/${lang}/book?service=${slug}`;

  return (
    <>
      <SiteHeader lang={lang} path={`/services/${slug}`} />
      <main id="main" className="wrap pt-5 pb-14 md:pt-10">
        <p>
          <Link href={`/${lang}#services`} className="link text-[0.95rem]">
            {t.servicePage.back}
          </Link>
        </p>

        <div className="mt-4 grid gap-8 md:grid-cols-[1.25fr_1fr] md:gap-12">
          <div className="grid content-start gap-5">
            <div className="sign flex items-center gap-4">
              <ServiceIcon slug={slug} className="size-10 flex-none md:size-14" />
              <h1 className="sign-title text-[clamp(2.2rem,10vw,3.6rem)]">{s.name}</h1>
            </div>
            <p className="max-w-[60ch] text-[1.075rem]">{s.intro}</p>

            <section aria-labelledby="includes">
              <h2 id="includes" className="text-[1.6rem]">{t.servicePage.includes}</h2>
              <ul className="mt-3 grid gap-2.5">
                {s.includes.map((line) => (
                  <li key={line} className="grid grid-cols-[auto_1fr] gap-3">
                    <CheckIcon className="mt-0.5 size-5 text-blue" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="prepare">
              <h2 id="prepare" className="text-[1.6rem]">{t.servicePage.prepare}</h2>
              <ul className="mt-3 grid list-disc gap-1.5 pl-5 marker:text-blue">
                {s.prepare.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>

            {s.note && <p className="max-w-[60ch] rounded-md border-l-4 border-yellow bg-white p-4">{s.note}</p>}
          </div>

          <aside className="grid content-start gap-4">
            <section aria-labelledby="prices" className="rounded-lg border-2 border-line bg-white p-5">
              <h2 id="prices" className="text-[1.6rem]">{t.price.guideTitle}</h2>
              <dl className="mt-3 divide-y divide-sky">
                {site.prices[slug].map((item) => (
                  <div key={item.label.en} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-3">
                    <dt>{item.label[lang]}</dt>
                    <dd className="font-bold text-blue">{priceLabel(item.fromKes, lang)}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-[0.92rem] text-muted">{t.price.estimateNote}</p>
              <Link href={book} className="btn btn-blue mt-4 hidden w-full md:flex">
                {t.cta.book}
              </Link>
            </section>

            <nav aria-labelledby="others" className="grid gap-2">
              <h2 id="others" className="text-[1.3rem]">{t.servicePage.otherServices}</h2>
              <ul className="grid gap-1.5">
                {SERVICE_SLUGS.filter((o) => o !== slug).map((o) => (
                  <li key={o}>
                    <Link href={`/${lang}/services/${o}`} className="link inline-flex items-center gap-2">
                      <ServiceIcon slug={o} className="size-5" />
                      {t.services[o].name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </main>
      <SiteFooter lang={lang} padForStickyBar />
      <StickyCta href={book} label={t.cta.book} />
    </>
  );
}
