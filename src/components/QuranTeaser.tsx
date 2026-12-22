"use client";

import Link from "next/link";
import { CinematicBg } from "@/components/CinematicBg";
import { SectionHeader } from "@/components/SectionHeader";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";

const FEATURED = [
  { n: 1, ar: "الفاتحة", en: "Al-Fatiha", count: 7 },
  { n: 36, ar: "يس", en: "Ya-Sin", count: 83 },
  { n: 55, ar: "الرحمن", en: "Ar-Rahman", count: 78 },
  { n: 67, ar: "الملك", en: "Al-Mulk", count: 30 },
  { n: 18, ar: "الكهف", en: "Al-Kahf", count: 110 },
  { n: 112, ar: "الإخلاص", en: "Al-Ikhlas", count: 4 },
];

export function QuranTeaser() {
  const { tr, isAr } = useI18n();

  return (
    <section id="quran" className="relative overflow-hidden py-28">
      <CinematicBg src={VIDEOS.kaabaCrowd} intensity="soft" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeader
          kicker={tr("القرآن الكريم", "The Holy Quran")}
          title={tr("المصحف والتفسير", "Mushaf & Interpretation")}
          description={tr(
            "اقرأ القرآن الكريم بالتشكيل، مع الترجمة الإنجليزية والتفسير، واستمع لأشهر القراء آية بآية أو السورة كاملة.",
            "Read the Holy Quran with full diacritics, English translation and tafsir, and listen to reciters ayah by ayah or surah by surah.",
          )}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="glass relative overflow-hidden rounded-[2rem] p-8 md:p-12">
            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
            <p className="font-quran text-4xl leading-[1.9] text-ivory md:text-5xl" dir="rtl">
              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </p>
            <p className="mt-6 max-w-md text-ivory/70">
              {tr(
                "114 سورة، ومعها تفسير الميسر وتفسير الجلالين والوسيط والبغوي والقرطبي، وتفسير ابن كثير بالإنجليزية.",
                "114 surahs with Tafsir Al-Muyassar, Jalalayn, Al-Waseet, Al-Baghawi, Al-Qurtubi, and Ibn Kathir in English.",
              )}
            </p>
            <Link
              href="/quran"
              className="btn-gold mt-8 inline-flex rounded-full px-8 py-3.5 font-bold text-night"
            >
              {tr("ادخل إلى المصحف", "Enter the Mushaf")} {isAr ? "←" : "→"}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {FEATURED.map((s) => (
              <Link
                key={s.n}
                href={`/quran?surah=${s.n}`}
                className="glass group rounded-2xl p-5 transition hover:-translate-y-1 hover:border-accent/60"
              >
                <span className="text-xs text-accent/80">
                  {String(s.n).padStart(3, "0")} · {s.count} {tr("آية", "ayahs")}
                </span>
                <span className="mt-3 block font-quran text-2xl text-ivory group-hover:text-accent">
                  {isAr ? `سورة ${s.ar}` : s.en}
                </span>
                <span className="mt-1 block text-xs text-ivory/50">{isAr ? s.en : `سورة ${s.ar}`}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
