"use client";

import Link from "next/link";
import { CinematicBg } from "@/components/CinematicBg";
import { SectionHeader } from "@/components/SectionHeader";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";

export type StoryCardData = {
  slug: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
};

export function ProphetStories({ stories }: { stories: StoryCardData[] }) {
  const { tr, isAr } = useI18n();

  return (
    <section id="prophets" className="relative overflow-hidden py-28">
      <CinematicBg src={VIDEOS.kaabaCrowd} intensity="strong" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeader
          kicker={tr("قصص الأنبياء", "Stories of the Prophets")}
          title={tr("عبر من حياة الأنبياء", "Lessons from the lives of the Prophets")}
          description={tr(
            "قصص من سير الأنبياء عليهم السلام، تُعرض بالعربية والإنجليزية، وتُحدَّث من لوحة الإدارة.",
            "Stories from the lives of the Prophets, presented in Arabic and English and maintained from the admin dashboard.",
          )}
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((s, i) => (
            <Link
              key={s.slug}
              href={`/prophets/${s.slug}`}
              className="glass group relative flex flex-col overflow-hidden rounded-[1.75rem] p-7 transition duration-500 hover:-translate-y-2 hover:border-accent/60"
            >
              <span className="absolute -end-6 -top-6 select-none font-quran text-[9rem] leading-none text-accent/[0.06] transition group-hover:text-accent/[0.12]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="relative grid h-16 w-16 place-items-center rounded-2xl border border-accent/40 bg-black/40 text-3xl">
                {s.icon}
              </span>
              <h3 className="relative mt-6 font-quran text-3xl text-ivory group-hover:text-accent">
                {isAr ? s.titleAr : s.titleEn}
              </h3>
              <p className="relative mt-3 flex-1 text-sm leading-relaxed text-ivory/65">
                {isAr ? s.summaryAr : s.summaryEn}
              </p>
              <span className="relative mt-6 text-sm font-semibold text-accent">
                {tr("اقرأ القصة", "Read the story")} {isAr ? "←" : "→"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
