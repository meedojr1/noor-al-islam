"use client";

import { useEffect, useMemo, useState } from "react";
import { CinematicBg } from "@/components/CinematicBg";
import { SectionHeader } from "@/components/SectionHeader";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";

type Timings = Record<string, string>;

type Prayer = { key: string; ar: string; en: string; time: string; date: Date };

const PRAYERS: { key: string; ar: string; en: string; icon: string }[] = [
  { key: "Fajr", ar: "الفجر", en: "Fajr", icon: "🌒" },
  { key: "Dhuhr", ar: "الظهر", en: "Dhuhr", icon: "☀️" },
  { key: "Asr", ar: "العصر", en: "Asr", icon: "🌤️" },
  { key: "Maghrib", ar: "المغرب", en: "Maghrib", icon: "🌇" },
  { key: "Isha", ar: "العشاء", en: "Isha", icon: "🌙" },
];

const MAKKAH = { lat: 21.4225, lng: 39.8262, label: "Makkah al-Mukarramah" };

// Converts "HH:MM" (possibly with a timezone suffix) to a Date on the given day.
function timeOn(day: Date, hhmm: string) {
  const [h, m] = hhmm.split(" ")[0].split(":").map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function PrayerTimes() {
  const { tr, isAr } = useI18n();
  const [coords, setCoords] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [timings, setTimings] = useState<Timings | null>(null);
  const [hijri, setHijri] = useState<{ day: string; monthAr: string; monthEn: string; year: string } | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  // Live clock (client only to avoid hydration differences).
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setCoords({ ...MAKKAH });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: tr("موقعك الحالي", "Your location") });
        setLocating(false);
      },
      () => {
        setCoords({ ...MAKKAH });
        setLocating(false);
      },
      { timeout: 8000 },
    );
  };

  // Default to Makkah until the visitor shares their location.
  useEffect(() => {
    if (!coords) setCoords({ ...MAKKAH });
  }, [coords]);

  // Fetch today's prayer times from the Aladhan API.
  useEffect(() => {
    if (!coords) return;
    const controller = new AbortController();
    const today = new Date();
    const stamp = `${pad(today.getDate())}-${pad(today.getMonth() + 1)}-${today.getFullYear()}`;
    setError(null);
    fetch(
      `https://api.aladhan.com/v1/timings/${stamp}?latitude=${coords.lat}&longitude=${coords.lng}&method=4`,
      { signal: controller.signal },
    )
      .then((r) => r.json())
      .then((json) => {
        if (json?.code !== 200) throw new Error("bad");
        setTimings(json.data.timings as Timings);
        const h = json.data.date.hijri;
        setHijri({ day: h.day, monthAr: h.month.ar, monthEn: h.month.en, year: h.year });
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setError(tr("تعذّر تحميل مواقيت الصلاة", "Could not load prayer times"));
      });
    return () => controller.abort();
    // Only refetch when the location changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords]);

  const { next, list, progress } = useMemo(() => {
    if (!timings || !now) return { next: null as Prayer | null, list: [] as Prayer[], progress: 0 };
    const list: Prayer[] = PRAYERS.map((p) => ({
      key: p.key,
      ar: p.ar,
      en: p.en,
      time: timings[p.key]?.split(" ")[0] ?? "--:--",
      date: timeOn(now, timings[p.key] ?? "00:00"),
    }));
    let next = list.find((p) => p.date.getTime() > now.getTime()) ?? null;
    let previousTime: number;
    if (!next) {
      // After Isha: the next prayer is tomorrow's Fajr.
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      next = { ...list[0], date: timeOn(tomorrow, timings.Fajr ?? "05:00") };
      previousTime = list[list.length - 1].date.getTime();
    } else {
      const idx = list.findIndex((p) => p.key === next!.key);
      previousTime = idx > 0 ? list[idx - 1].date.getTime() : timeOn(new Date(now.getTime() - 86400000), timings.Isha ?? "20:00").getTime();
    }
    const span = next.date.getTime() - previousTime;
    const elapsed = now.getTime() - previousTime;
    const progress = span > 0 ? Math.min(1, Math.max(0, elapsed / span)) : 0;
    return { next, list, progress };
  }, [timings, now]);

  const remaining = next && now ? Math.max(0, next.date.getTime() - now.getTime()) : 0;
  const hh = Math.floor(remaining / 3600000);
  const mm = Math.floor((remaining % 3600000) / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);

  return (
    <section id="prayer" className="relative overflow-hidden py-28">
      <CinematicBg src={VIDEOS.prayer} intensity="soft" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeader
          kicker={tr("مواقيت الصلاة", "Prayer Times")}
          title={tr("الصلاة نور القلوب", "Prayer, the light of hearts")}
          description={tr(
            "مواقيت الصلاة لليوم، مع العد التنازلي للصلاة القادمة. يمكنك مشاركة موقعك لحساب دقيق.",
            "Today's prayer times with a live countdown to the next prayer. Share your location for exact local times.",
          )}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          {/* Next prayer countdown */}
          <div className="glass relative overflow-hidden rounded-[2rem] p-8 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ivory/60">
              <span>{coords?.label ?? ""}</span>
              <span>
                {hijri &&
                  (isAr
                    ? `${hijri.day} ${hijri.monthAr} ${hijri.year} هـ`
                    : `${hijri.day} ${hijri.monthEn} ${hijri.year} AH`)}
              </span>
            </div>

            <div className="mt-8">
              <p className="text-sm uppercase tracking-[0.3em] text-accent">
                {tr("الصلاة القادمة", "Next prayer")}
              </p>
              <p className="mt-2 font-quran text-5xl text-ivory md:text-6xl">
                {next ? (isAr ? PRAYERS.find((p) => p.key === next.key)?.ar : next.en) : "—"}
                {next && <span className="ms-4 text-2xl text-accent">{next.time}</span>}
              </p>
            </div>

            <div dir="ltr" className="mt-8 flex items-end gap-3 font-mono text-5xl font-semibold text-ivory md:text-7xl">
              <TimeBlock value={pad(hh)} label={tr("ساعة", "hrs")} />
              <span className="pb-6 text-accent">:</span>
              <TimeBlock value={pad(mm)} label={tr("دقيقة", "min")} />
              <span className="pb-6 text-accent">:</span>
              <TimeBlock value={pad(ss)} label={tr("ثانية", "sec")} />
            </div>

            <div className="mt-10">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-2 to-accent transition-[width] duration-1000"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-ivory/50">
                {tr("التقدم نحو الصلاة القادمة", "Progress toward the next prayer")}
              </p>
            </div>

            <button
              type="button"
              onClick={requestLocation}
              disabled={locating}
              className="mt-8 rounded-full border border-accent/50 px-5 py-2 text-sm text-accent transition hover:bg-accent hover:text-night disabled:opacity-50"
            >
              {locating ? tr("جارٍ تحديد الموقع…", "Locating…") : tr("📍 استخدم موقعي", "📍 Use my location")}
            </button>
            {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
          </div>

          {/* Daily list */}
          <div className="glass rounded-[2rem] p-4 md:p-6">
            <ul className="divide-y divide-white/10">
              {PRAYERS.map((p) => {
                const item = list.find((x) => x.key === p.key);
                const isNext = next?.key === p.key;
                return (
                  <li
                    key={p.key}
                    className={`flex items-center justify-between gap-4 rounded-2xl px-4 py-5 transition ${
                      isNext ? "bg-accent/15 shadow-[inset_0_0_0_1px_var(--accent)]" : ""
                    }`}
                  >
                    <span className="flex items-center gap-3 text-lg text-ivory">
                      <span aria-hidden="true">{p.icon}</span>
                      {isAr ? p.ar : p.en}
                    </span>
                    <span dir="ltr" className="font-mono text-xl text-accent">
                      {item?.time ?? "--:--"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="px-4 pt-4 text-xs text-ivory/40">
              {tr("طريقة الحساب: جامعة أم القرى · Umm al-Qura", "Calculation: Umm al-Qura · أم القرى")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function TimeBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="tabular-nums">{value}</span>
      <span className="mt-2 text-[10px] font-sans uppercase tracking-[0.25em] text-ivory/50">{label}</span>
    </div>
  );
}
