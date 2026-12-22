"use client";

import { useI18n } from "@/lib/i18n";
import type { Season } from "@/lib/hijri";

// Decorative seasonal effects: Ramadan lanterns & stars, Eid confetti & sparkles.
export function SeasonEffects({ season }: { season: Season }) {
  const { tr } = useI18n();

  if (season === "default") return null;

  if (season === "ramadan") {
    return (
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
        <div className="absolute right-6 top-24 h-28 w-28 animate-[float_8s_ease-in-out_infinite] rounded-full bg-[#f5d98a] shadow-[0_0_80px_25px_rgba(245,217,138,0.35)] md:h-40 md:w-40">
          <div className="absolute -right-3 top-2 h-full w-full rounded-full bg-[#0b0820]" />
        </div>
        {Array.from({ length: 26 }).map((_, i) => (
          <span
            key={i}
            className="absolute h-1 w-1 animate-[twinkle_3s_ease-in-out_infinite] rounded-full bg-[#fff3c4]"
            style={{
              left: `${(i * 37) % 100}%`,
              top: `${(i * 23) % 60}%`,
              animationDelay: `${(i % 7) * 0.4}s`,
            }}
          />
        ))}
        <div className="absolute left-0 right-0 top-[72px] flex justify-around opacity-80">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="lantern origin-top text-2xl"
              style={{ animationDelay: `${i * 0.5}s` }}
            >
              🏮
            </span>
          ))}
        </div>
        <div className="absolute inset-x-0 top-[112px] mx-auto w-max rounded-full border border-accent/40 bg-black/40 px-5 py-1.5 text-xs font-semibold tracking-wide text-accent backdrop-blur">
          {tr("رمضان كريم · Ramadan Kareem", "Ramadan Kareem · رمضان كريم")}
        </div>
      </div>
    );
  }

  const isFitr = season === "eid-fitr";
  const colors = isFitr
    ? ["#5fe0c4", "#ffd86b", "#ffffff", "#b993ff"]
    : ["#6fd39a", "#f5efe0", "#d9b26a", "#ffffff"];

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 44 }).map((_, i) => (
        <span
          key={i}
          className="confetti absolute top-[-5%] block h-2.5 w-1.5 rounded-sm"
          style={{
            left: `${(i * 29) % 100}%`,
            background: colors[i % colors.length],
            animationDuration: `${7 + (i % 6)}s`,
            animationDelay: `${(i % 9) * 0.8}s`,
          }}
        />
      ))}
      <div className="absolute inset-x-0 top-[72px] mx-auto w-max rounded-full border border-accent/40 bg-black/40 px-5 py-1.5 text-xs font-semibold tracking-wide text-accent backdrop-blur">
        {isFitr
          ? tr("عيد فطر مبارك · Eid al-Fitr Mubarak", "Eid al-Fitr Mubarak · عيد فطر مبارك")
          : tr("عيد أضحى مبارك · Eid al-Adha Mubarak", "Eid al-Adha Mubarak · عيد أضحى مبارك")}
      </div>
    </div>
  );
}
