"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ayahAudioUrl } from "@/lib/reciters";

type Options = {
  folder: string | null; // reciter folder (everyayah)
  surah: number;
  totalAyahs: number;
};

// Plays a surah ayah-by-ayah. In "continuous" mode the next ayah starts automatically,
// so the reciter reads the whole surah; otherwise each ayah stops after it finishes.
export function useAyahPlayer({ folder, surah, totalAyahs }: Options) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const folderRef = useRef(folder);
  const surahRef = useRef(surah);
  const totalRef = useRef(totalAyahs);
  const ayahRef = useRef(1);
  const continuousRef = useRef(true);

  const [ayah, setAyah] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [continuous, setContinuousState] = useState(true);
  const [error, setError] = useState<string | null>(null);

  folderRef.current = folder;
  surahRef.current = surah;
  totalRef.current = totalAyahs;

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audioRef.current = audio;

    const onPlay = () => {
      setPlaying(true);
      setError(null);
    };
    const onPause = () => setPlaying(false);
    const onWaiting = () => setLoading(true);
    const onCanPlay = () => setLoading(false);
    const onTime = () => {
      if (audio.duration > 0) setProgress(audio.currentTime / audio.duration);
    };
    const onEnded = () => {
      setProgress(1);
      if (continuousRef.current && ayahRef.current < totalRef.current) {
        load(ayahRef.current + 1, true);
      } else {
        setPlaying(false);
      }
    };
    const onError = () => {
      setLoading(false);
      setPlaying(false);
      setError("audio");
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("canplay", onCanPlay);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("canplay", onCanPlay);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
    // `load` is stable (defined with useCallback below and only reads refs).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback((target: number, autoplay: boolean) => {
    const audio = audioRef.current;
    const currentFolder = folderRef.current;
    if (!audio || !currentFolder) return;
    const clamped = Math.min(Math.max(1, target), totalRef.current);
    ayahRef.current = clamped;
    setAyah(clamped);
    setProgress(0);
    setError(null);
    setLoading(true);
    audio.src = ayahAudioUrl(currentFolder, surahRef.current, clamped);
    if (autoplay) {
      audio.play().catch(() => {
        setPlaying(false);
        setLoading(false);
      });
    } else {
      audio.pause();
      setLoading(false);
    }
  }, []);

  // Reset to the first ayah whenever the surah or reciter changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    ayahRef.current = 1;
    setAyah(1);
    setProgress(0);
    setLoading(false);
    audio.removeAttribute("src");
    audio.load();
  }, [folder, surah]);

  const playAyah = useCallback((n: number) => load(n, true), [load]);

  const playFromStart = useCallback(() => load(1, true), [load]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !folderRef.current) return;
    if (!audio.getAttribute("src")) {
      load(ayahRef.current, true);
      return;
    }
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, [load]);

  const next = useCallback(() => {
    if (ayahRef.current < totalRef.current) load(ayahRef.current + 1, true);
  }, [load]);

  const prev = useCallback(() => {
    if (ayahRef.current > 1) load(ayahRef.current - 1, true);
  }, [load]);

  const setContinuous = useCallback((value: boolean) => {
    continuousRef.current = value;
    setContinuousState(value);
  }, []);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  return {
    ayah,
    playing,
    loading,
    progress,
    error,
    continuous,
    setContinuous,
    playAyah,
    playFromStart,
    toggle,
    next,
    prev,
    stop,
  };
}
