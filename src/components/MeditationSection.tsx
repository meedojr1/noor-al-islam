"use client";

import { useEffect, useMemo, useState } from "react";
import { SectionHeader } from "@/components/SectionHeader";
import { useAyahPlayer } from "@/lib/useAyahPlayer";
import { useI18n } from "@/lib/i18n";
import { VIDEOS, type VideoKey } from "@/lib/media";
import { usableReciters } from "@/lib/reciters";

const SCENES: { key: VideoKey; ar: string; en: string; descAr: string; descEn: string }[] = [
  {
    key: "kaaba",
    ar: "الطواف حول الكعبة",
    en: "Tawaf around the Kaaba",
    descAr: "مشهد سينمائي لجموع المصلين يطوفون حول البيت العتيق.",
    descEn: "A cinematic view of pilgrims circling the ancient House.",
  },
  {
    key: "prayer",
    ar: "الصلاة في المسجد",
    en: "Prayer in the mosque",
    descAr: "لحظات خاشعة داخل المسجد مع الركوع والسجود.",
    descEn: "Quiet moments of worship inside the mosque.",
  },
  {
    key: "nature",
    ar: "الطبيعة الهادئة",
    en: "Calm nature",
    descAr: "ضوء الفجر يتسلل بين أشجار الغابة الضبابية.",
    descEn: "Dawn light drifting through a misty forest.",
  },
];

// Well-known calm surahs for meditation (with their ayah counts).
const SURAHS = [
  { n: 1, ar: "الفاتحة", en: "Al-Fatiha", count: 7 },
  { n: 36, ar: "يس", en: "Ya-Sin", count: 83 },
  { n: 55, ar: "الرحمن", en: "Ar-Rahman", count: 78 },
  { n: 56, ar: "الواقعة", en: "Al-Waqi'ah", count: 96 },
  { n: 67, ar: "الملك", en: "Al-Mulk", count: 30 },
  { n: 18, ar: "الكهف", en: "Al-Kahf", count: 110 },
  { n: 94, ar: "الشرح", en: "Ash-Sharh", count: 8 },
  { n: 93, ar: "الضحى", en: "Ad-Duha", count: 11 },
  { n: 112, ar: "الإخلاص", en: "Al-Ikhlas", count: 4 },
];

export function MeditationSection() {
  const { tr, isAr } = useI18n();
  const reciters = useMemo(() => usableReciters(), []);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [scene, setScene] = useState<VideoKey | null>(null);
  const [reciterId, setReciterId] = useState<number | null>(null);
  const [surahN, setSurahN] = useState(55);
  const [query, setQuery] = useState("");
  const [immersive, setImmersive] = useState(false);

  const reciter = reciters.find((r) => r.id === reciterId) ?? null;
  const surah = SURAHS.find((s) => s.n === surahN) ?? SURAHS[2];
  const filteredReciters = reciters.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()));

  const player = useAyahPlayer({
    folder: immersive && reciter ? reciter.folder : null,
    surah: surah.n,
    totalAyahs: surah.count,
  });

  // Start playback when the visitor enters immersive mode.
  useEffect(() => {
    if (immersive && reciter) player.playFromStart();
    else player.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immersive, reciter?.folder, surah.n]);

  const sceneData = SCENES.find((s) => s.key === scene) ?? SCENES[0];

  const begin = () => {
    if (!scene || !reciter) return;
    setImmersive(true);
  };

  const exit = () => {
    setImmersive(false);
    player.stop();
  };

  return (
    <section id="meditation" className="relative overflow-hidden py-28">
      {/* Background: the chosen cinematic scene (or a calm default) */}
      <div className="absolute inset-0" aria-hidden="true">
        <video
          key={scene ?? "default"}
          className="cinematic-video absolute inset-0 h-full w-full object-cover transition duration-[1.5s]"
          src={VIDEOS[scene ?? "nature"]}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04060b] via-[#04060b]/75 to-[#04060b]" />
        <div className="film-grain absolute inset-0" />
      </div>

      {immersive && scene && reciter ? (
        <div className="relative z-10 mx-auto flex min-h-[80vh] max-w-6xl flex-col justify-between px-6 md:px-10">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={exit}
              className="rounded-full border border-ivory/30 bg-black/30 px-5 py-2 text-sm text-ivory backdrop-blur hover:border-accent hover:text-accent"
            >
              {tr("← تغيير الاختيار", "← Change selection")}
            </button>
            <span className="text-xs uppercase tracking-[0.3em] text-accent">
              {player.playing ? tr("● يتم التشغيل", "● Playing") : tr("متوقف مؤقتاً", "Paused")}
            </span>
          </div>

          <div className="text-center">
            <p className="text-sm uppercase tracking-[0.35em] text-accent">{tr(sceneData.ar, sceneData.en)}</p>
            <p className="mt-4 font-quran text-6xl leading-tight text-shimmer md:text-8xl">
              {isAr ? `سورة ${surah.ar}` : `Surah ${surah.en}`}
            </p>
            <p className="mt-4 text-lg text-ivory/80">
              {reciter.name} · {tr(`الآية ${player.ayah} من ${surah.count}`, `Ayah ${player.ayah} of ${surah.count}`)}
            </p>
          </div>

          <div className="glass mx-auto mb-10 w-full max-w-2xl rounded-[2rem] p-6">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-gradient-to-r from-accent-2 to-accent" style={{ width: `${player.progress * 100}%` }} />
            </div>
            <div className="mt-6 flex items-center justify-center gap-5">
              <button type="button" onClick={player.prev} className="ctrl-btn" aria-label="Previous ayah">
                ⏮
              </button>
              <button type="button" onClick={player.toggle} className="btn-gold grid h-16 w-16 place-items-center rounded-full text-2xl text-night" aria-label="Play or pause">
                {player.loading ? "◌" : player.playing ? "❚❚" : "▶"}
              </button>
              <button type="button" onClick={player.next} className="ctrl-btn" aria-label="Next ayah">
                ⏭
              </button>
            </div>
            <label className="mt-5 flex items-center justify-center gap-3 text-sm text-ivory/70">
              <input
                type="checkbox"
                checked={player.continuous}
                onChange={(e) => player.setContinuous(e.target.checked)}
                className="accent-[var(--accent)] h-4 w-4"
              />
              {tr("متابعة السورة تلقائياً آية بعد آية", "Continue the surah automatically, ayah by ayah")}
            </label>
            {player.error && <p className="mt-3 text-center text-sm text-red-300">{tr("تعذّر تحميل الصوت", "Audio failed to load")}</p>}
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
          <SectionHeader
            kicker={tr("جلسة تأمل", "Meditation")}
            title={tr("اختر مشهدك ثم القارئ", "Choose your scene, then your reciter")}
            description={tr(
              "ثلاث خطوات بسيطة: اختر المشهد السينمائي، ثم القارئ، ثم السورة، وابدأ الاستماع مع الصورة.",
              "Three simple steps: pick a cinematic scene, select a reciter and a surah, then begin listening with the visuals.",
            )}
          />

          {/* Steps indicator */}
          <div className="mt-10 flex flex-wrap gap-3 text-sm">
            {[
              tr("١ · المشهد", "1 · Scene"),
              tr("٢ · القارئ", "2 · Reciter"),
              tr("٣ · الاستماع", "3 · Listen"),
            ].map((label, i) => {
              const n = (i + 1) as 1 | 2 | 3;
              const reached = step >= n;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (n === 1 || (n === 2 && scene) || (n === 3 && scene && reciter)) setStep(n);
                  }}
                  className={`rounded-full border px-5 py-2 transition ${
                    reached ? "border-accent bg-accent/15 text-accent" : "border-white/15 text-ivory/50"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {step === 1 && (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {SCENES.map((s) => {
                const selected = scene === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      setScene(s.key);
                      setStep(2);
                    }}
                    className={`group relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border text-start transition duration-500 hover:-translate-y-1 ${
                      selected ? "border-accent shadow-[0_0_50px_-10px_var(--accent)]" : "border-white/15"
                    }`}
                  >
                    <video
                      className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-90"
                      src={VIDEOS[s.key]}
                      muted
                      loop
                      playsInline
                      autoPlay
                      preload="metadata"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#04060b] via-[#04060b]/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="font-quran text-3xl text-ivory group-hover:text-accent">{isAr ? s.ar : s.en}</p>
                      <p className="mt-2 text-sm text-ivory/60">{isAr ? s.descAr : s.descEn}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <div className="glass rounded-[2rem] p-6 md:p-8">
                <p className="mb-4 text-sm text-ivory/70">{tr("اختر القارئ", "Select a reciter")}</p>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tr("ابحث باسم القارئ…", "Search by reciter name…")}
                  className="mb-4 w-full rounded-full border border-white/15 bg-black/40 px-5 py-3 text-ivory placeholder:text-ivory/40 focus:border-accent focus:outline-none"
                />
                <div className="grid max-h-[420px] gap-2 overflow-y-auto pe-2 sm:grid-cols-2">
                  {filteredReciters.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setReciterId(r.id)}
                      className={`rounded-xl border px-4 py-3 text-start text-sm transition ${
                        reciterId === r.id
                          ? "border-accent bg-accent/15 text-accent"
                          : "border-white/10 bg-black/30 text-ivory/85 hover:border-accent/50"
                      }`}
                    >
                      {r.name}
                      <span className="ms-2 text-xs text-ivory/40">{r.bitrate}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="glass flex flex-col rounded-[2rem] p-6 md:p-8">
                <p className="mb-4 text-sm text-ivory/70">{tr("اختر السورة", "Select a surah")}</p>
                <div className="grid max-h-[300px] gap-2 overflow-y-auto pe-2">
                  {SURAHS.map((s) => (
                    <button
                      key={s.n}
                      type="button"
                      onClick={() => setSurahN(s.n)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition ${
                        surahN === s.n ? "border-accent bg-accent/15 text-accent" : "border-white/10 bg-black/30 text-ivory/85"
                      }`}
                    >
                      <span className="font-quran text-lg">{s.ar}</span>
                      <span className="text-xs text-ivory/50">{s.en}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-auto pt-8">
                  <p className="text-sm text-ivory/60">
                    {tr("المشهد:", "Scene:")} <span className="text-ivory">{isAr ? sceneData.ar : sceneData.en}</span>
                  </p>
                  <p className="mt-1 text-sm text-ivory/60">
                    {tr("القارئ:", "Reciter:")}{" "}
                    <span className="text-ivory">{reciter ? reciter.name : tr("لم يُختر بعد", "Not selected yet")}</span>
                  </p>
                  <div className="mt-6 flex gap-3">
                    <button type="button" onClick={() => setStep(1)} className="rounded-full border border-white/20 px-5 py-3 text-sm text-ivory/80 hover:border-accent">
                      {tr("رجوع", "Back")}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (reciter) setStep(3);
                      }}
                      disabled={!reciter}
                      className="btn-gold flex-1 rounded-full px-5 py-3 text-sm font-bold text-night disabled:opacity-40"
                    >
                      {tr("متابعة", "Continue")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="glass mt-10 grid place-items-center rounded-[2rem] p-10 text-center md:p-16">
              <p className="text-sm uppercase tracking-[0.35em] text-accent">{tr("جاهز للبدء", "Ready to begin")}</p>
              <p className="mt-6 font-quran text-5xl text-ivory md:text-6xl">
                {isAr ? `سورة ${surah.ar}` : `Surah ${surah.en}`}
              </p>
              <p className="mt-4 text-ivory/70">
                {reciter?.name} · {isAr ? sceneData.ar : sceneData.en}
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => setStep(2)} className="rounded-full border border-white/20 px-6 py-3 text-sm text-ivory/80 hover:border-accent">
                  {tr("تغيير السورة أو القارئ", "Change surah or reciter")}
                </button>
                <button type="button" onClick={begin} className="btn-gold rounded-full px-10 py-3.5 text-base font-bold text-night shadow-[0_0_40px_-5px_var(--accent)]">
                  {tr("▶ ابدأ الاستماع", "▶ Begin listening")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
