"use client";

import { useEffect, useState } from "react";
import { CinematicBg } from "@/components/CinematicBg";
import { SectionHeader } from "@/components/SectionHeader";
import { findNextHijriDate, hijriParts, msUntil, splitDuration } from "@/lib/hijri";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";

type Target = { label: string; date: Date; ms: number };

// Ramadan begins on 1 Ramadan (month 9), Eid al-Fitr on 1 Shawwal (month 10),
// Eid al-Adha on 10 Dhu al-Hijjah (month 12). Computed from the Hijri calendar.
export function RamadanCountdown() {
  const { tr, isAr } = useI18n();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!now) {
    return (
      <section id="ramadan" className="relative overflow-hidden py-28">
        <CinematicBg src={VIDEOS.nature} intensity="strong" />
        <div className="relative z-10 mx-auto h-96 max-w-7xl px-6" />
      </section>
    );
  }

  const current = hijriParts(now);
  const inRamadan = current.month === 9;
  const ramadanDate = findNextHijriDate(9, 1, now);
  const eidFitr = findNextHijriDate(10, 1, now);
  const eidAdha = findNextHijriDate(12, 10, now);

  const main: Target = inRamadan
    ? { label: tr("رمضان مبارك — حتى عيد الفطر", "Ramadan Mubarak — until Eid al-Fitr"), date: eidFitr, ms: msUntil(eidFitr, now) }
    : { label: tr("الأيام المتبقية حتى رمضان", "Days until Ramadan"), date: ramadanDate, ms: msUntil(ramadanDate, now) };

  const parts = splitDuration(main.ms);
  const ramadanDay = inRamadan ? current.day : 0;

  const others: Target[] = [
    { label: tr("عيد الفطر المبارك", "Eid al-Fitr"), date: eidFitr, ms: msUntil(eidFitr, now) },
    { label: tr("عيد الأضحى المبارك", "Eid al-Adha"), date: eidAdha, ms: msUntil(eidAdha, now) },
  ];

  const dayCount = (ms: number) => Math.ceil(ms / 86400000);

  return (
    <section id="ramadan" className="relative overflow-hidden py-28">
      <CinematicBg src={VIDEOS.nature} intensity="strong" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeader
          kicker={tr("شهر الرحمة", "Month of mercy")}
          title={tr("العد التنازلي لرمضان", "Countdown to Ramadan")}
          description={tr(
            "احسب الأيام المتبقية حتى شهر رمضان المبارك وأعياد المسلمين، محسوبة بالتقويم الهجري.",
            "Count the days until the blessed month of Ramadan and the two Eids, calculated from the Hijri calendar.",
          )}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="glass relative overflow-hidden rounded-[2rem] p-8 md:p-12">
            <p className="text-sm uppercase tracking-[0.3em] text-accent">{main.label}</p>
            <div className="mt-6 flex items-end gap-4">
              <span className="font-quran text-[clamp(5rem,14vw,11rem)] leading-none text-shimmer tabular-nums">
                {inRamadan ? Math.max(0, dayCount(main.ms)) : parts.days}
              </span>
              <span className="pb-4 text-xl text-ivory/70">{tr("يوم", "days")}</span>
            </div>

            <div dir="ltr" className="mt-6 flex gap-4 font-mono text-2xl text-ivory md:text-3xl">
              <span>{String(parts.hours).padStart(2, "0")}h</span>
              <span>{String(parts.minutes).padStart(2, "0")}m</span>
              <span>{String(parts.seconds).padStart(2, "0")}s</span>
            </div>

            <p className="mt-8 text-sm text-ivory/60">
              {inRamadan
                ? tr(`اليوم ${ramadanDay} من شهر رمضان المبارك`, `Day ${ramadanDay} of Ramadan`)
                : tr(
                    `التاريخ الميلادي: ${main.date.toLocaleDateString(isAr ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}`,
                    `Gregorian date: ${main.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`,
                  )}
            </p>
          </div>

          <div className="grid gap-6">
            {others.map((o) => (
              <div key={o.label} className="glass rounded-[2rem] p-7">
                <div className="flex items-center justify-between">
                  <span className="text-lg text-ivory">{o.label}</span>
                  <span className="text-3xl" aria-hidden="true">
                    {o.label.includes("الفطر") || o.label.includes("Fitr") ? "🌙" : "🐑"}
                  </span>
                </div>
                <p className="mt-4 font-quran text-5xl text-accent tabular-nums">
                  {dayCount(o.ms)}
                  <span className="ms-3 text-base font-sans text-ivory/60">{tr("يوم", "days")}</span>
                </p>
                <p className="mt-2 text-xs text-ivory/50">
                  {o.date.toLocaleDateString(isAr ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
