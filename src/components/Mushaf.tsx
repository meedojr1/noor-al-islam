"use client";

import { useEffect, useMemo, useState } from "react";
import { CinematicBg } from "@/components/CinematicBg";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";
import { usableReciters } from "@/lib/reciters";
import { useAyahPlayer } from "@/lib/useAyahPlayer";

type SurahMeta = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
};

type AyahRow = {
  n: number; // ayah number inside the surah
  text: string; // Arabic (Uthmani script)
  translation: string; // English (Saheeh International)
  tafsir: string; // selected Arabic tafsir
};

const TAFSIRS = [
  { id: "ar.muyassar", ar: "تفسير الميسر", en: "Al-Muyassar (Arabic)" },
  { id: "ar.jalalayn", ar: "تفسير الجلالين", en: "Jalalayn (Arabic)" },
  { id: "ar.waseet", ar: "التفسير الوسيط", en: "Al-Waseet (Arabic)" },
  { id: "ar.baghawi", ar: "تفسير البغوي", en: "Al-Baghawi (Arabic)" },
  { id: "ar.qurtubi", ar: "تفسير القرطبي", en: "Al-Qurtubi (Arabic)" },
  { id: "en.ibnkathir", ar: "تفسير ابن كثير (إنجليزي)", en: "Ibn Kathir (English)" },
];

const EN_TAFSIR_CDN = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/en-tafisr-ibn-kathir";

const cleanText = (s: string) => s.replace(/\uFEFF/g, "").trim();

// API names look like "سُورَةُ ٱلْفَاتِحَةِ": drop the leading word "سورة" to get the bare name.
const bareName = (name: string) => name.replace(/^\S+\s+/, "");

async function loadSurah(n: number, tafsirId: string): Promise<AyahRow[]> {
  const isArabicTafsir = tafsirId.startsWith("ar.");
  const editions = ["quran-uthmani", "en.sahih", ...(isArabicTafsir ? [tafsirId] : [])];
  const res = await fetch(`https://api.alquran.cloud/v1/surah/${n}/editions/${editions.join(",")}`);
  if (!res.ok) throw new Error("Failed to load surah");
  const json = (await res.json()) as {
    data: { edition: { identifier: string }; ayahs: { numberInSurah: number; text: string }[] }[];
  };
  const byId = new Map<string, { numberInSurah: number; text: string }[]>();
  for (const item of json.data) byId.set(item.edition.identifier, item.ayahs);

  const arabic = byId.get("quran-uthmani") ?? [];
  const english = byId.get("en.sahih") ?? [];
  const tafsir = isArabicTafsir ? byId.get(tafsirId) ?? [] : [];

  return arabic.map((a, i) => ({
    n: a.numberInSurah,
    text: cleanText(a.text),
    translation: english[i]?.text ?? "",
    tafsir: tafsir[i]?.text ?? "",
  }));
}

export function Mushaf({ initialSurah }: { initialSurah: number }) {
  const { tr, isAr } = useI18n();
  const reciters = useMemo(() => usableReciters(), []);

  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [surahN, setSurahN] = useState(initialSurah);
  const [ayahs, setAyahs] = useState<AyahRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tafsirId, setTafsirId] = useState("ar.muyassar");
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTafsir, setShowTafsir] = useState(false);
  const [reciterId, setReciterId] = useState<number | null>(null);
  const [reciterQuery, setReciterQuery] = useState("");
  const [surahQuery, setSurahQuery] = useState("");

  const reciter = reciters.find((r) => r.id === reciterId) ?? null;
  const meta = surahs.find((s) => s.number === surahN) ?? null;
  const total = meta?.numberOfAyahs ?? ayahs.length;

  const player = useAyahPlayer({
    folder: reciter?.folder ?? null,
    surah: surahN,
    totalAyahs: total || 1,
  });

  // Restore the last chosen reciter, or default to Alafasy.
  useEffect(() => {
    const saved = Number(window.localStorage.getItem("noor-reciter"));
    const fallback = reciters.find((r) => /alafasy/i.test(r.folder)) ?? reciters[0];
    const found = reciters.find((r) => r.id === saved);
    setReciterId((found ?? fallback)?.id ?? null);
  }, [reciters]);

  useEffect(() => {
    if (reciterId) window.localStorage.setItem("noor-reciter", String(reciterId));
  }, [reciterId]);

  // Load the surah index once.
  useEffect(() => {
    fetch("https://api.alquran.cloud/v1/surah")
      .then((r) => r.json())
      .then((json: { data: SurahMeta[] }) => setSurahs(json.data))
      .catch(() => setError(tr("تعذّر تحميل فهرس السور", "Could not load the surah index")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load the ayahs (text, translation, tafsir) for the selected surah.
  useEffect(() => {
    const controller = { cancelled: false };
    setLoading(true);
    setError(null);
    loadSurah(surahN, tafsirId)
      .then((rows) => {
        if (!controller.cancelled) setAyahs(rows);
      })
      .catch(() => {
        if (!controller.cancelled) setError(tr("تعذّر تحميل السورة، حاول مرة أخرى", "Could not load the surah, please retry"));
      })
      .finally(() => {
        if (!controller.cancelled) setLoading(false);
      });
    return () => {
      controller.cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahN, tafsirId]);

  // Keep the URL shareable and keep the active ayah in view while playing.
  useEffect(() => {
    window.history.replaceState(null, "", `/quran?surah=${surahN}`);
  }, [surahN]);

  useEffect(() => {
    if (!player.playing) return;
    document.getElementById(`ayah-${player.ayah}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [player.ayah, player.playing]);

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.name.includes(surahQuery.trim()) ||
        String(s.number) === q,
    );
  }, [surahs, surahQuery]);

  const filteredReciters = useMemo(() => {
    const q = reciterQuery.trim().toLowerCase();
    if (!q) return reciters;
    return reciters.filter((r) => r.name.toLowerCase().includes(q));
  }, [reciters, reciterQuery]);

  const showBismillah = surahN !== 1 && surahN !== 9;

  return (
    <div className="relative min-h-screen overflow-hidden pb-40 pt-32">
      <CinematicBg src={VIDEOS.kaabaCrowd} intensity="strong" />

      <div className="relative z-10 mx-auto grid max-w-7xl gap-6 px-4 md:px-8 lg:grid-cols-[320px_1fr]">
        {/* Surah index */}
        <aside className="glass flex max-h-[calc(100vh-10rem)] flex-col rounded-[1.75rem] p-4 lg:sticky lg:top-28">
          <input
            type="search"
            value={surahQuery}
            onChange={(e) => setSurahQuery(e.target.value)}
            placeholder={tr("ابحث عن سورة…", "Search surah…")}
            className="mb-3 w-full rounded-full border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/40 focus:border-accent focus:outline-none"
          />
          <div className="flex-1 space-y-1 overflow-y-auto pe-1">
            {filteredSurahs.map((s) => {
              const active = s.number === surahN;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => setSurahN(s.number)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition ${
                    active ? "bg-accent/20 text-accent shadow-[inset_0_0_0_1px_var(--accent)]" : "text-ivory/80 hover:bg-white/5"
                  }`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-accent/30 text-xs text-accent">
                    {s.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-quran text-xl leading-tight">{bareName(s.name)}</span>
                    <span className="block truncate text-xs text-ivory/50">
                      {s.englishName} · {s.numberOfAyahs} {tr("آية", "ayahs")}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Reading area */}
        <main className="min-w-0">
          <div className="glass grid gap-4 rounded-[1.75rem] p-5 md:grid-cols-2 md:p-6">
            <label className="flex flex-col gap-2 text-sm text-ivory/70">
              {tr("القارئ", "Reciter")}
              <input
                type="search"
                value={reciterQuery}
                onChange={(e) => setReciterQuery(e.target.value)}
                placeholder={tr("ابحث باسم القارئ…", "Search reciter…")}
                className="rounded-full border border-white/15 bg-black/40 px-4 py-2 text-sm text-ivory placeholder:text-ivory/40 focus:border-accent focus:outline-none"
              />
              <select
                value={reciterId ?? ""}
                onChange={(e) => setReciterId(Number(e.target.value))}
                size={1}
                className="rounded-xl border border-white/15 bg-[#0a0d14] px-3 py-2.5 text-sm text-ivory focus:border-accent focus:outline-none"
              >
                {filteredReciters.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} · {r.bitrate}
                  </option>
                ))}
              </select>
              <span className="text-xs text-ivory/40">
                {tr(`${reciters.length} قارئ متاح`, `${reciters.length} reciters available`)}
              </span>
            </label>

            <div className="flex flex-col gap-2 text-sm text-ivory/70">
              {tr("التفسير", "Interpretation")}
              <select
                value={tafsirId}
                onChange={(e) => setTafsirId(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0a0d14] px-3 py-2.5 text-sm text-ivory focus:border-accent focus:outline-none"
              >
                {TAFSIRS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {isAr ? t.ar : t.en}
                  </option>
                ))}
              </select>
              <div className="mt-2 flex flex-wrap gap-2">
                <Toggle label={tr("الترجمة الإنجليزية", "English translation")} on={showTranslation} onClick={() => setShowTranslation((v) => !v)} />
                <Toggle label={tr("عرض التفسير", "Show interpretation")} on={showTafsir} onClick={() => setShowTafsir((v) => !v)} />
              </div>
            </div>
          </div>

          {/* Surah heading */}
          <div className="glass relative mt-6 overflow-hidden rounded-[1.75rem] p-8 text-center md:p-10">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
            <p className="text-xs uppercase tracking-[0.35em] text-accent">
              {meta ? `${meta.revelationType === "Meccan" ? tr("مكية", "Meccan") : tr("مدنية", "Medinan")} · ${meta.numberOfAyahs} ${tr("آية", "ayahs")}` : ""}
            </p>
            <h1 className="mt-4 font-quran text-6xl text-shimmer md:text-7xl">
              {meta ? `سورة ${bareName(meta.name)}` : "…"}
            </h1>
            <p className="mt-3 text-ivory/60">
              {meta ? `${meta.englishName} — ${meta.englishNameTranslation}` : ""}
            </p>
            {showBismillah && (
              <p className="mt-8 font-quran text-3xl text-ivory/90" dir="rtl">
                بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
              </p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={player.playFromStart}
                disabled={!reciter}
                className="btn-gold rounded-full px-7 py-3 text-sm font-bold text-night disabled:opacity-40"
              >
                ▶ {tr("تشغيل السورة كاملة", "Play full surah")}
              </button>
              <button
                type="button"
                onClick={() => setShowTafsir((v) => !v)}
                className="rounded-full border border-accent/50 px-7 py-3 text-sm text-accent hover:bg-accent/10"
              >
                {tr("التفسير", "Interpretation")}
              </button>
            </div>
          </div>

          {error && <p className="mt-6 rounded-2xl border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-200">{error}</p>}

          {loading ? (
            <div className="mt-10 grid gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="glass h-32 animate-pulse rounded-3xl" />
              ))}
            </div>
          ) : (
            <div className="mt-8 space-y-5">
              {ayahs.map((a) => (
                <AyahCard
                  key={`${surahN}-${a.n}`}
                  surahN={surahN}
                  ayah={a}
                  active={player.ayah === a.n && (player.playing || player.loading)}
                  current={player.ayah === a.n}
                  showTranslation={showTranslation}
                  showTafsir={showTafsir}
                  tafsirId={tafsirId}
                  onPlay={() => player.playAyah(a.n)}
                  canPlay={!!reciter}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Audio player */}
      <div className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 md:px-6 md:pb-5">
        <div className="glass-nav mx-auto flex max-w-7xl flex-col gap-3 rounded-[1.5rem] px-5 py-4 md:flex-row md:items-center md:gap-6">
          <div className="min-w-0 md:w-64">
            <p className="truncate text-sm font-semibold text-ivory">{reciter?.name ?? tr("اختر قارئاً", "Choose a reciter")}</p>
            <p className="truncate text-xs text-accent">
              {meta ? `${isAr ? `سورة ${bareName(meta.name)}` : meta.englishName} · ${tr("الآية", "Ayah")} ${player.ayah}/${total}` : ""}
            </p>
            {player.error && <p className="text-xs text-red-300">{tr("تعذّر تحميل الصوت لهذه الآية", "This ayah audio is unavailable")}</p>}
          </div>

          <div className="flex flex-1 items-center justify-center gap-4">
            <button type="button" onClick={player.prev} className="ctrl-btn" aria-label={tr("الآية السابقة", "Previous ayah")}>
              ⏮
            </button>
            <button
              type="button"
              onClick={player.toggle}
              disabled={!reciter}
              className="btn-gold grid h-14 w-14 place-items-center rounded-full text-xl text-night disabled:opacity-40"
              aria-label={player.playing ? "Pause" : "Play"}
            >
              {player.loading ? "◌" : player.playing ? "❚❚" : "▶"}
            </button>
            <button type="button" onClick={player.next} className="ctrl-btn" aria-label={tr("الآية التالية", "Next ayah")}>
              ⏭
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 md:w-72 md:justify-end">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-ivory/80">
              <input
                type="checkbox"
                checked={player.continuous}
                onChange={(e) => player.setContinuous(e.target.checked)}
                className="accent-[var(--accent)] h-4 w-4"
              />
              {tr("تكملة السورة تلقائياً", "Continue surah automatically")}
            </label>
          </div>

          <div className="absolute inset-x-0 -top-px h-px overflow-hidden rounded-full bg-white/10 md:hidden">
            <div className="h-full bg-accent" style={{ width: `${player.progress * 100}%` }} />
          </div>
        </div>
        <div className="mx-auto hidden max-w-7xl px-6 md:block">
          <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-gradient-to-r from-accent-2 to-accent transition-[width] duration-300" style={{ width: `${player.progress * 100}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-full border px-4 py-1.5 text-xs transition ${
        on ? "border-accent bg-accent text-night" : "border-white/20 text-ivory/70 hover:border-accent"
      }`}
    >
      {label}
    </button>
  );
}

function AyahCard({
  surahN,
  ayah,
  active,
  current,
  showTranslation,
  showTafsir,
  tafsirId,
  onPlay,
  canPlay,
}: {
  surahN: number;
  ayah: AyahRow;
  active: boolean;
  current: boolean;
  showTranslation: boolean;
  showTafsir: boolean;
  tafsirId: string;
  onPlay: () => void;
  canPlay: boolean;
}) {
  const { tr } = useI18n();
  const [open, setOpen] = useState(false);
  const [enTafsir, setEnTafsir] = useState<string | null>(null);
  const [enLoading, setEnLoading] = useState(false);

  const isEnglishTafsir = tafsirId === "en.ibnkathir";
  const tafsirVisible = showTafsir || open;

  // English tafsir (Ibn Kathir) is fetched per ayah only when it is needed.
  useEffect(() => {
    if (!isEnglishTafsir || !tafsirVisible || enTafsir !== null) return;
    let cancelled = false;
    setEnLoading(true);
    fetch(`${EN_TAFSIR_CDN}/${surahN}/${ayah.n}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((json: { text?: string }) => {
        if (!cancelled) setEnTafsir(json.text ?? "");
      })
      .catch(() => {
        if (!cancelled) setEnTafsir("");
      })
      .finally(() => {
        if (!cancelled) setEnLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isEnglishTafsir, tafsirVisible, enTafsir, surahN, ayah.n]);

  const tafsirText = isEnglishTafsir ? enTafsir ?? "" : ayah.tafsir;

  return (
    <article
      id={`ayah-${ayah.n}`}
      className={`glass rounded-[1.75rem] p-6 transition duration-500 md:p-8 ${
        current ? "border-accent/70 shadow-[0_0_60px_-20px_var(--accent)]" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <span className={`ayah-badge grid h-11 min-w-11 place-items-center rounded-full px-2 text-sm text-accent ${active ? "animate-pulse" : ""}`}>
          {ayah.n}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPlay}
            disabled={!canPlay}
            className="rounded-full border border-accent/50 px-4 py-1.5 text-xs text-accent transition hover:bg-accent hover:text-night disabled:opacity-40"
          >
            {active ? "❚❚ " : "▶ "}
            {tr("استماع", "Listen")}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-full border border-white/20 px-4 py-1.5 text-xs text-ivory/70 transition hover:border-accent hover:text-accent"
          >
            {tr("التفسير", "Tafsir")}
          </button>
        </div>
      </div>

      <p className="mt-6 font-quran text-[1.65rem] leading-[2.6] text-ivory md:text-[2rem]" dir="rtl">
        {ayah.text}
        <span className="mx-2 text-accent/80">﴿{ayah.n}﴾</span>
      </p>

      {showTranslation && ayah.translation && (
        <p className="mt-4 text-sm leading-relaxed text-ivory/65" dir="ltr">
          {ayah.translation}
        </p>
      )}

      {tafsirVisible && (
        <div className="mt-6 rounded-2xl border border-accent/20 bg-black/35 p-5">
          <p className="mb-2 text-xs uppercase tracking-[0.25em] text-accent">{tr("التفسير", "Interpretation")}</p>
          {isEnglishTafsir ? (
            <div className="max-h-72 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-ivory/80" dir="ltr">
              {enLoading ? tr("جارٍ التحميل…", "Loading…") : tafsirText || tr("لا يوجد تفسير لهذه الآية", "No interpretation available for this ayah")}
            </div>
          ) : (
            <p className="whitespace-pre-line text-base leading-loose text-ivory/85" dir="rtl">
              {tafsirText || tr("لا يوجد تفسير لهذه الآية", "No interpretation available for this ayah")}
            </p>
          )}
        </div>
      )}

      {current && <span className="sr-only">{tr("الآية الحالية", "Current ayah")}</span>}
    </article>
  );
}
