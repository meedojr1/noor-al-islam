"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "ar" | "en";

type I18nValue = {
  lang: Lang;
  isAr: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  // Pick the Arabic or English string for the current language.
  tr: (ar: string, en: string) => string;
};

const I18nContext = createContext<I18nValue | null>(null);
const STORAGE_KEY = "noor-al-islam-lang";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");

  // Restore the saved language after mount (avoids hydration mismatches).
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ar") setLangState(saved);
  }, []);

  // Keep <html> direction and language in sync with the selected language.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "ar" ? "en" : "ar");
  }, [lang, setLang]);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      isAr: lang === "ar",
      setLang,
      toggleLang,
      tr: (ar, en) => (lang === "ar" ? ar : en),
    }),
    [lang, setLang, toggleLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
