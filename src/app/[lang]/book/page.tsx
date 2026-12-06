import type { Metadata } from "next";
import { businessWhatsApp, isServiceSlug, site } from "@/config/site";
import { BookingForm } from "@/components/BookingForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getDict } from "@/lib/i18n";
import { langFrom } from "@/lib/page";
import { BOOKING_WINDOW_DAYS, nairobiToday } from "@/lib/validation";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ service?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFrom(params);
  const t = getDict(lang);
  return { title: t.book.title, description: t.book.lede };
}

export default async function BookPage({ params, searchParams }: Props) {
  const lang = await langFrom(params);
  const t = getDict(lang);
  const { service } = await searchParams;
  const requested = typeof service === "string" && isServiceSlug(service) ? service : "";

  const minDate = nairobiToday();
  const max = new Date(`${minDate}T00:00:00Z`);
  max.setUTCDate(max.getUTCDate() + BOOKING_WINDOW_DAYS);

  return (
    <>
      <SiteHeader lang={lang} path="/book" />
      <main id="main" className="wrap max-w-3xl pt-6 pb-14 md:pt-10">
        <h1 className="text-[clamp(2.3rem,9vw,3.4rem)]">{t.book.title}</h1>
        <p className="mt-2 mb-7 max-w-[56ch] text-muted">{t.book.lede}</p>
        <BookingForm
          lang={lang}
          areas={site.areas}
          defaultService={requested}
          whatsappEnabled={businessWhatsApp() !== null}
          minDate={minDate}
          maxDate={max.toISOString().slice(0, 10)}
        />
      </main>
      <SiteFooter lang={lang} />
    </>
  );
}
