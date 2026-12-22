"use client";

import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";

export function Navbar() {
  const { tr, toggleLang, isAr } = useI18n();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/quran", label: tr("المصحف", "Quran") },
    { href: "/#prayer", label: tr("الصلاة", "Prayer") },
    { href: "/#ramadan", label: tr("رمضان", "Ramadan") },
    { href: "/#radio", label: tr("الإذاعة", "Radio") },
    { href: "/#prophets", label: tr("قصص الأنبياء", "Prophets") },
    { href: "/#meditation", label: tr("التأمل", "Meditation") },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="glass-nav mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <span className="crescent-logo grid h-10 w-10 place-items-center rounded-full border border-accent/60 text-lg text-accent">
            ☾
          </span>
          <span className="leading-tight">
            <span className="block font-quran text-xl text-ivory">نور الإسلام</span>
            <span className="block text-[10px] uppercase tracking-[0.3em] text-accent/80">Noor Al-Islam</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="nav-link text-sm text-ivory/80 transition hover:text-accent"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language"
            className="flex items-center gap-2 rounded-full border border-accent/50 bg-black/30 px-4 py-1.5 text-sm font-semibold text-ivory transition hover:bg-accent hover:text-night"
          >
            <span aria-hidden="true">🌐</span>
            {isAr ? "English" : "العربية"}
          </button>
          <Link
            href="/admin"
            className="hidden rounded-full border border-ivory/20 px-3 py-1.5 text-xs text-ivory/70 transition hover:border-accent hover:text-accent md:inline-block"
          >
            {tr("الإدارة", "Admin")}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 text-ivory lg:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <nav className="glass-nav mx-4 mt-2 grid gap-1 rounded-2xl p-3 lg:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-ivory/90 hover:bg-white/5 hover:text-accent"
            >
              {l.label}
            </Link>
          ))}
          <Link href="/admin" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-ivory/60">
            {tr("لوحة الإدارة", "Admin dashboard")}
          </Link>
        </nav>
      )}
    </header>
  );
}
