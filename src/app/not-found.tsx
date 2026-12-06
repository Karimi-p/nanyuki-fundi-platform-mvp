import { headers } from "next/headers";
import Link from "next/link";
import { getDict } from "@/lib/i18n";

export default async function NotFound() {
  const lang = (await headers()).get("x-lang") === "sw" ? "sw" : "en";
  const t = getDict(lang);
  return (
    <main id="main" className="wrap grid max-w-2xl gap-4 py-16">
      <div className="sign">
        <h1 className="sign-title">{t.notFound.title}</h1>
      </div>
      <p>{t.notFound.body}</p>
      <Link href={`/${lang}`} className="link">
        {t.notFound.home}
      </Link>
    </main>
  );
}
