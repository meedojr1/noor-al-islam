import type { Metadata } from "next";
import { Amiri, Cairo } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SeasonEffects } from "@/components/SeasonEffects";
import { I18nProvider } from "@/lib/i18n";
import { getEffectiveSeason } from "@/lib/site";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "نور الإسلام | Noor Al-Islam",
  description:
    "Noor Al-Islam: cinematic Islamic experience with the Holy Quran, tafsir, Quran radio, prayer times, Ramadan countdown and stories of the Prophets.",
};

// The seasonal theme comes from the database, so render per request.
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { season } = await getEffectiveSeason();

  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${amiri.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-[#04060b] font-sans text-ivory antialiased" data-season={season}>
        <I18nProvider>
          <Navbar />
          <SeasonEffects season={season} />
          {children}
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
