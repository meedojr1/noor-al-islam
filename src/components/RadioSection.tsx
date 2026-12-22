"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CinematicBg } from "@/components/CinematicBg";
import { SectionHeader } from "@/components/SectionHeader";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";

type Station = { id: number; name: string; url: string };

export function RadioSection() {
  const { tr, isAr } = useI18n();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState<Station | null>(null);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [volume, setVolume] = useState(0.8);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;
    audio.addEventListener("playing", () => {
      setPlaying(true);
      setBuffering(false);
    });
    audio.addEventListener("pause", () => setPlaying(false));
    audio.addEventListener("waiting", () => setBuffering(true));
    audio.addEventListener("error", () => {
      setPlaying(false);
      setBuffering(false);
      setError(tr("تعذّر تشغيل هذه الإذاعة", "This station could not be played"));
    });
    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/radios", { signal: controller.signal })
      .then((r) => r.json())
      .then((json: { radios?: Station[]; error?: string }) => {
        setStations(json.radios ?? []);
        if (json.error) setError(json.error);
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setError("Failed to load stations");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stations;
    return stations.filter((s) => s.name.toLowerCase().includes(q));
  }, [stations, query]);

  const playStation = (station: Station) => {
    const audio = audioRef.current;
    if (!audio) return;
    setError(null);
    setCurrent(station);
    setBuffering(true);
    audio.src = station.url;
    audio.volume = volume;
    audio.play().catch(() => {
      setBuffering(false);
      setError(tr("اضغط تشغيل مرة أخرى", "Press play again"));
    });
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    if (audio.paused) {
      setBuffering(true);
      audio.play().catch(() => setBuffering(false));
    } else {
      audio.pause();
    }
  };

  const bars = Array.from({ length: 24 });

  return (
    <section id="radio" className="relative overflow-hidden py-28">
      <CinematicBg src={VIDEOS.nature} intensity="strong" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <SectionHeader
          kicker={tr("إذاعة القرآن", "Quran Radio")}
          title={tr("استمع للقرآن الكريم مباشرة", "Listen to the Quran, live")}
          description={tr(
            "إذاعات قرآنية مباشرة من أشهر القراء والمحطات، اختر إذاعتك واستمع في أي وقت.",
            "Live Quran stations from renowned reciters and channels. Pick one and listen at any time.",
          )}
        />

        {/* Now playing */}
        <div className="glass mt-12 flex flex-col gap-6 rounded-[2rem] p-6 md:flex-row md:items-center md:p-8">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!current}
            aria-label={playing ? "Pause" : "Play"}
            className="btn-gold grid h-20 w-20 shrink-0 place-items-center rounded-full text-3xl text-night disabled:opacity-40"
          >
            {buffering ? "◌" : playing ? "❚❚" : "▶"}
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-[0.3em] text-accent">
              {playing ? tr("● مباشر الآن", "● Live now") : tr("الإذاعة المختارة", "Selected station")}
            </p>
            <p className="mt-1 truncate font-quran text-3xl text-ivory">
              {current ? current.name : tr("اختر إذاعة للبدء", "Choose a station to start")}
            </p>
            <div className="mt-3 flex h-10 items-end gap-1" aria-hidden="true">
              {bars.map((_, i) => (
                <span
                  key={i}
                  className={`eq-bar w-1.5 rounded-full bg-accent ${playing ? "" : "paused"}`}
                  style={{ animationDelay: `${(i % 8) * 0.09}s`, height: `${30 + ((i * 17) % 60)}%` }}
                />
              ))}
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm text-ivory/70">
            <span>🔊</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="accent-[var(--accent)] w-32"
              aria-label={tr("مستوى الصوت", "Volume")}
            />
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr("ابحث عن إذاعة…", "Search stations…")}
            className="w-full max-w-sm rounded-full border border-white/15 bg-black/40 px-5 py-3 text-ivory placeholder:text-ivory/40 focus:border-accent focus:outline-none"
          />
          <span className="text-sm text-ivory/50">
            {tr(`${filtered.length} إذاعة`, `${filtered.length} stations`)}
          </span>
        </div>

        {loading ? (
          <div className="mt-10 grid place-items-center py-20 text-ivory/60">
            {tr("جارٍ تحميل الإذاعات…", "Loading stations…")}
          </div>
        ) : (
          <div className="mt-8 grid max-h-[560px] gap-3 overflow-y-auto pe-2 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => {
              const active = current?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => playStation(s)}
                  className={`group flex items-center gap-4 rounded-2xl border p-4 text-start transition ${
                    active
                      ? "border-accent bg-accent/15"
                      : "border-white/10 bg-black/35 hover:border-accent/50 hover:bg-white/5"
                  }`}
                >
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm ${
                      active ? "bg-accent text-night" : "bg-white/10 text-accent"
                    }`}
                  >
                    {active && playing ? "❚❚" : "▶"}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-base font-semibold text-ivory">{s.name}</span>
                    <span className="block text-xs text-ivory/50">{isAr ? "بث مباشر" : "Live stream"}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
