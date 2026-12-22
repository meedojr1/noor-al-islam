"use client";

import Link from "next/link";
import { CinematicBg } from "@/components/CinematicBg";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";

const VERSES = [
  {
    ar: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    en: "Verily, in the remembrance of Allah do hearts find rest.",
    ref: { ar: "سورة الرعد ٢٨", en: "Ar-Ra'd 13:28" },
  },
  {
    ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    en: "Indeed, with hardship comes ease.",
    ref: { ar: "سورة الشرح ٦", en: "Ash-Sharh 94:6" },
  },
  {
    ar: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
    en: "And say: My Lord, increase me in knowledge.",
    ref: { ar: "سورة طه ١١٤", en: "Ta-Ha 20:114" },
  },
  {
    ar: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
    en: "Indeed, Allah is with the patient.",
    ref: { ar: "سورة البقرة ١٥٣", en: "Al-Baqarah 2:153" },
  },
];

export function Hero() {
  const { tr } = useI18n();
  // Rotate the verse of the day deterministically (no hydration mismatch).
  const dayIndex = Math.floor(Date.now() / 86400000) % VERSES.length;
  const verse = VERSES[dayIndex];

  return (
    <section id="top" className="relative flex min-h-screen items-center overflow-hidden pt-28">
      <CinematicBg src={VIDEOS.kaaba} intensity="strong" />

      {/* Cinematic letterbox bars */}
      <div className="letterbox-top pointer-events-none absolute inset-x-0 top-0 z-10 h-[7vh] bg-black" />
      <div className="letterbox-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[7vh] bg-black" />

      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 md:px-10">
        <p className="reveal mb-6 inline-flex items-center gap-3 text-xs uppercase tracking-[0.4em] text-accent">
          <span className="h-px w-10 bg-accent" />
          {tr("منصة إسلامية سينمائية", "A cinematic Islamic experience")}
        </p>

        <h1 className="reveal-delay-1 font-quran text-[clamp(3.5rem,11vw,9rem)] leading-[0.95] text-shimmer">
          {tr("نور الإسلام", "Noor Al-Islam")}
        </h1>

        <p className="reveal-delay-2 mt-6 max-w-2xl text-lg leading-relaxed text-ivory/80 md:text-xl">
          {tr(
            "رحلة روحانية بين القرآن الكريم والصلاة والذكر وقصص الأنبياء، في أجواء سينمائية تملأ القلب سكينة.",
            "A spiritual journey through the Holy Quran, prayer, remembrance and the stories of the Prophets, in a cinematic atmosphere made for stillness.",
          )}
        </p>

        <div className="reveal-delay-3 mt-10 flex flex-wrap gap-4">
          <Link
            href="/quran"
            className="btn-gold rounded-full px-8 py-3.5 text-base font-bold text-night shadow-[0_0_40px_-5px_var(--accent)]"
          >
            {tr("افتح المصحف الشريف", "Open the Holy Quran")}
          </Link>
          <a
            href="#meditation"
            className="rounded-full border border-ivory/30 bg-white/5 px-8 py-3.5 text-base font-semibold text-ivory backdrop-blur transition hover:border-accent hover:text-accent"
          >
            {tr("ابدأ جلسة تأمل", "Start a meditation")}
          </a>
        </div>

        <figure className="glass reveal-delay-3 mt-14 max-w-xl rounded-3xl p-6 md:p-8">
          <p className="font-quran text-2xl leading-loose text-ivory md:text-3xl" dir="rtl">
            ﴿ {verse.ar} ﴾
          </p>
          <figcaption className="mt-3 flex items-center justify-between gap-4 text-sm text-ivory/60">
            <span>{tr(verse.ref.ar, verse.ref.en)}</span>
            <span className="text-accent">{tr("آية اليوم", "Verse of the day")}</span>
          </figcaption>
          <p className="mt-2 text-sm italic text-ivory/50">{verse.en}</p>
        </figure>
      </div>

      <a
        href="#quran"
        aria-label="Scroll down"
        className="absolute bottom-16 left-1/2 z-20 -translate-x-1/2 text-accent/80"
      >
        <span className="scroll-cue grid h-12 w-7 place-items-start justify-center rounded-full border border-accent/60 pt-2">
          <span className="h-2 w-1 rounded-full bg-accent" />
        </span>
      </a>
    </section>
  );
}
