"use client";

import Link from "next/link";
import { CinematicBg } from "@/components/CinematicBg";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";

export type StoryDetail = {
  slug: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  contentAr: string;
  contentEn: string;
};

export function StoryView({ story }: { story: StoryDetail }) {
  const { tr, isAr } = useI18n();
  const title = isAr ? story.titleAr : story.titleEn;
  const summary = isAr ? story.summaryAr : story.summaryEn;
  const paragraphs = (isAr ? story.contentAr : story.contentEn)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="relative min-h-screen overflow-hidden pb-28 pt-40">
      <CinematicBg src={VIDEOS.kaaba} intensity="strong" />
      <div className="relative z-10 mx-auto max-w-3xl px-6">
        <Link href="/#prophets" className="text-sm text-accent hover:underline">
          {tr("← كل القصص", "← All stories")}
        </Link>

        <div className="mt-10 flex items-center gap-5">
          <span className="grid h-20 w-20 place-items-center rounded-3xl border border-accent/40 bg-black/40 text-4xl">
            {story.icon}
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-accent">
              {tr("قصص الأنبياء", "Stories of the Prophets")}
            </p>
            <h1 className="mt-2 font-quran text-5xl leading-tight text-ivory md:text-6xl">{title}</h1>
          </div>
        </div>

        {summary && <p className="mt-8 text-xl leading-relaxed text-ivory/80">{summary}</p>}

        <div className="glass mt-10 space-y-6 rounded-[2rem] p-8 md:p-12">
          {paragraphs.map((p, i) => (
            <p
              key={i}
              className={`text-lg leading-loose text-ivory/90 ${i === 0 ? "first-letter:text-accent" : ""}`}
            >
              {p}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}
