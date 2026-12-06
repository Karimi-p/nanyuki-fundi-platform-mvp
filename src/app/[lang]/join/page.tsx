import type { Metadata } from "next";
import { site } from "@/config/site";
import { ApplicationForm } from "@/components/ApplicationForm";
import { CheckIcon } from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDict } from "@/lib/i18n";
import { langFrom } from "@/lib/page";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = getDict(lang);
  return { title: t.join.title, description: t.join.lede };
}

export default async function JoinPage({ params }: Props) {
  const lang = await langFrom(params);
  const t = getDict(lang);
  return (
    <>
      <SiteHeader lang={lang} path="/join" />
      <main id="main" className="wrap max-w-3xl pt-6 pb-14 md:pt-10">
        <h1 className="text-[clamp(2.3rem,9vw,3.4rem)]">{t.join.title}</h1>
        <p className="mt-2 max-w-[58ch] text-muted">{t.join.lede}</p>

        <section aria-labelledby="req" className="mt-6 mb-8 rounded-lg bg-yellow-soft p-5">
          <h2 id="req" className="text-[1.5rem]">
            {t.join.requirementsTitle}
          </h2>
          <ul className="mt-3 grid gap-2">
            {t.join.requirements.map((r) => (
              <li key={r} className="grid grid-cols-[auto_1fr] gap-3">
                <CheckIcon className="mt-0.5 size-5 text-blue" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </section>

        <ApplicationForm lang={lang} areas={site.areas} />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
