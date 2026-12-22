"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { tr } = useI18n();
  return (
    <footer className="relative border-t border-accent/20 bg-[#03050a] px-6 py-14">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 text-center">
        <span className="font-quran text-4xl text-shimmer">نور الإسلام</span>
        <p className="max-w-xl text-sm leading-relaxed text-ivory/60">
          {tr(
            "﴿ اللَّهُ نُورُ السَّمَاوَاتِ وَالْأَرْضِ ﴾ — بالنور نهتدي، وبالقرآن نطمئن.",
            "“Allah is the Light of the heavens and the earth.” — Qur'an 24:35",
          )}
        </p>
        <nav className="flex flex-wrap justify-center gap-6 text-sm text-ivory/70">
          <Link href="/quran" className="hover:text-accent">{tr("المصحف", "Quran")}</Link>
          <Link href="/#prayer" className="hover:text-accent">{tr("الصلاة", "Prayer")}</Link>
          <Link href="/#radio" className="hover:text-accent">{tr("الإذاعة", "Radio")}</Link>
          <Link href="/#prophets" className="hover:text-accent">{tr("قصص الأنبياء", "Prophets")}</Link>
          <Link href="/#meditation" className="hover:text-accent">{tr("التأمل", "Meditation")}</Link>
          <Link href="/admin" className="hover:text-accent">{tr("الإدارة", "Admin")}</Link>
        </nav>
        <div className="h-px w-40 bg-gradient-to-r from-transparent via-accent to-transparent" />
        <p className="font-quran text-2xl text-accent">Made by Medo JR 99</p>
        <p className="text-xs text-ivory/40">© {new Date().getFullYear()} Noor Al-Islam</p>
      </div>
    </footer>
  );
}
