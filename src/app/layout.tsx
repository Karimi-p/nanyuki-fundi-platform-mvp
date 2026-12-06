import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { site } from "@/config/site";
import "./globals.css";

// Archivo, self-hosted (Latin subset, width + weight axes). Used for
// headings only; body text uses the phone's own system font, which costs
// nothing to download on a slow connection.
const archivo = localFont({
  src: "../fonts/archivo-latin-wdth.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = {
  title: { default: site.businessName, template: `%s | ${site.businessName}` },
  description:
    "Book verified fundis in Nanyuki for TV mounting, plumbing, electrical work and Wi-Fi or TV setup. Request on WhatsApp, pay the fundi by M-Pesa when the job is done.",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#1c3d8f",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading headers makes every page render per request, which the
  // per-request CSP nonce (set in src/proxy.ts) requires.
  const h = await headers();
  const lang = h.get("x-lang") === "sw" ? "sw" : "en";
  return (
    <html lang={lang} className={archivo.variable}>
      <body className="min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
