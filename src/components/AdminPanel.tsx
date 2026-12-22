"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CinematicBg } from "@/components/CinematicBg";
import { useI18n } from "@/lib/i18n";
import { VIDEOS } from "@/lib/media";
import type { Season, SeasonSetting } from "@/lib/hijri";

type Story = {
  id: number;
  slug: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  contentAr: string;
  contentEn: string;
  sortOrder: number;
};

const EMPTY_STORY: Omit<Story, "id"> = {
  slug: "",
  icon: "✦",
  titleAr: "",
  titleEn: "",
  summaryAr: "",
  summaryEn: "",
  contentAr: "",
  contentEn: "",
  sortOrder: 0,
};

export function AdminPanel() {
  const { tr, isAr } = useI18n();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [stories, setStories] = useState<Story[]>([]);
  const [editing, setEditing] = useState<Story | null>(null);
  const [draft, setDraft] = useState<Omit<Story, "id"> | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [setting, setSetting] = useState<SeasonSetting>("auto");
  const [season, setSeason] = useState<Season>("default");

  const loadStories = useCallback(async () => {
    const res = await fetch("/api/stories", { cache: "no-store" });
    const json = (await res.json()) as { stories: Story[] };
    setStories(json.stories);
  }, []);

  const loadSettings = useCallback(async () => {
    const res = await fetch("/api/settings", { cache: "no-store" });
    const json = (await res.json()) as { setting: SeasonSetting; season: Season };
    setSetting(json.setting);
    setSeason(json.season);
  }, []);

  useEffect(() => {
    fetch("/api/admin/login", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: { authed: boolean }) => setAuthed(json.authed))
      .catch(() => setAuthed(false));
  }, []);

  useEffect(() => {
    if (authed) {
      loadStories();
      loadSettings();
    }
  }, [authed, loadStories, loadSettings]);

  const login = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setLoginError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) {
      setPassword("");
      setAuthed(true);
    } else {
      setLoginError(tr("كلمة المرور غير صحيحة", "Incorrect password"));
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setEditing(null);
    setDraft(null);
  };

  const changeSeason = async (value: SeasonSetting) => {
    setNotice(null);
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ season: value }),
    });
    if (res.ok) {
      const json = (await res.json()) as { setting: SeasonSetting; season: Season };
      setSetting(json.setting);
      setSeason(json.season);
      setNotice(tr("تم حفظ المظهر الموسمي", "Seasonal theme saved"));
    } else if (res.status === 401) {
      setAuthed(false);
    }
  };

  const startNew = () => {
    setEditing(null);
    setDraft({ ...EMPTY_STORY, sortOrder: (stories.at(-1)?.sortOrder ?? 0) + 1 });
    setFormError(null);
  };

  const startEdit = (story: Story) => {
    setEditing(story);
    const { id: _id, ...rest } = story;
    setDraft(rest);
    setFormError(null);
  };

  const saveStory = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setFormError(null);
    const res = await fetch(editing ? `/api/stories/${editing.id}` : "/api/stories", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    setBusy(false);
    if (!res.ok || !json.ok) {
      if (res.status === 401) setAuthed(false);
      setFormError(json.error ?? tr("تعذّر الحفظ", "Could not save"));
      return;
    }
    setNotice(tr("تم حفظ القصة", "Story saved"));
    setDraft(null);
    setEditing(null);
    await loadStories();
  };

  const deleteStory = async (story: Story) => {
    const ok = window.confirm(
      tr(`هل تريد حذف قصة "${story.titleAr}"؟`, `Delete the story "${story.titleEn}"?`),
    );
    if (!ok) return;
    const res = await fetch(`/api/stories/${story.id}`, { method: "DELETE" });
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    if (editing?.id === story.id) {
      setEditing(null);
      setDraft(null);
    }
    setNotice(tr("تم حذف القصة", "Story deleted"));
    await loadStories();
  };

  const seasons: { value: SeasonSetting; ar: string; en: string; icon: string }[] = [
    { value: "auto", ar: "تلقائي (التقويم الهجري)", en: "Automatic (Hijri calendar)", icon: "🗓️" },
    { value: "default", ar: "الوضع العادي", en: "Standard theme", icon: "☾" },
    { value: "ramadan", ar: "رمضان كريم", en: "Ramadan Kareem", icon: "🏮" },
    { value: "eid-fitr", ar: "عيد الفطر المبارك", en: "Eid al-Fitr", icon: "🌙" },
    { value: "eid-adha", ar: "عيد الأضحى المبارك", en: "Eid al-Adha", icon: "🐑" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden px-4 pb-24 pt-32 md:px-8">
      <CinematicBg src={VIDEOS.nature} intensity="strong" />
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-accent">{tr("لوحة التحكم", "Control room")}</p>
            <h1 className="mt-2 font-quran text-5xl text-ivory md:text-6xl">{tr("لوحة الإدارة", "Admin Dashboard")}</h1>
          </div>
          <div className="flex gap-3">
            <Link href="/" className="rounded-full border border-ivory/20 px-5 py-2 text-sm text-ivory/80 hover:border-accent">
              {tr("الموقع", "View site")}
            </Link>
            {authed && (
              <button type="button" onClick={logout} className="rounded-full border border-red-400/40 px-5 py-2 text-sm text-red-200 hover:bg-red-500/10">
                {tr("تسجيل الخروج", "Log out")}
              </button>
            )}
          </div>
        </div>

        {authed === null && <p className="text-ivory/60">{tr("جارٍ التحقق…", "Checking session…")}</p>}

        {authed === false && (
          <form onSubmit={login} className="glass mx-auto max-w-md rounded-[2rem] p-8 md:p-10">
            <p className="text-4xl">🔐</p>
            <h2 className="mt-4 font-quran text-3xl text-ivory">{tr("تسجيل الدخول", "Sign in")}</h2>
            <p className="mt-2 text-sm text-ivory/60">{tr("أدخل كلمة مرور الإدارة للمتابعة.", "Enter the admin password to continue.")}</p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={tr("كلمة المرور", "Password")}
              autoFocus
              className="mt-6 w-full rounded-full border border-white/15 bg-black/40 px-5 py-3 text-ivory placeholder:text-ivory/40 focus:border-accent focus:outline-none"
            />
            {loginError && <p className="mt-3 text-sm text-red-300">{loginError}</p>}
            <button
              type="submit"
              disabled={busy || !password}
              className="btn-gold mt-6 w-full rounded-full px-6 py-3 font-bold text-night disabled:opacity-40"
            >
              {busy ? tr("جارٍ الدخول…", "Signing in…") : tr("دخول", "Enter")}
            </button>
          </form>
        )}

        {authed && (
          <div className="space-y-8">
            {notice && (
              <div className="rounded-2xl border border-accent/40 bg-accent/10 px-5 py-3 text-sm text-accent" role="status">
                {notice}
              </div>
            )}

            {/* Seasonal effects */}
            <section className="glass rounded-[2rem] p-6 md:p-8">
              <h2 className="font-quran text-3xl text-ivory">{tr("المظهر الموسمي والمؤثرات", "Seasonal theme & effects")}</h2>
              <p className="mt-2 text-sm text-ivory/60">
                {tr("اختر المظهر الذي يراه الزوار: رمضان، عيد الفطر، عيد الأضحى، أو الوضع العادي.", "Choose the look visitors see: Ramadan, Eid al-Fitr, Eid al-Adha, or the standard theme.")}
              </p>
              <p className="mt-3 text-xs text-accent">
                {tr("المظهر الحالي المعروض:", "Currently showing:")} {seasons.find((s) => s.value === setting)?.[isAr ? "ar" : "en"]} → {season}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {seasons.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => changeSeason(s.value)}
                    className={`rounded-2xl border p-4 text-start transition ${
                      setting === s.value ? "border-accent bg-accent/15" : "border-white/10 bg-black/30 hover:border-accent/50"
                    }`}
                  >
                    <span className="text-2xl">{s.icon}</span>
                    <span className="mt-3 block text-sm font-semibold text-ivory">{isAr ? s.ar : s.en}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Stories manager */}
            <section className="glass rounded-[2rem] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-quran text-3xl text-ivory">{tr("قصص الأنبياء", "Stories of the Prophets")}</h2>
                  <p className="mt-2 text-sm text-ivory/60">{tr(`${stories.length} قصة منشورة`, `${stories.length} stories published`)}</p>
                </div>
                <button type="button" onClick={startNew} className="btn-gold rounded-full px-6 py-2.5 text-sm font-bold text-night">
                  + {tr("قصة جديدة", "New story")}
                </button>
              </div>

              <ul className="mt-6 divide-y divide-white/10">
                {stories.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-4">
                      <span className="grid h-12 w-12 place-items-center rounded-xl border border-accent/30 bg-black/40 text-2xl">{s.icon}</span>
                      <div>
                        <p className="font-quran text-2xl text-ivory">{s.titleAr}</p>
                        <p className="text-xs text-ivory/50">
                          {s.titleEn} · /prophets/{s.slug}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => startEdit(s)} className="rounded-full border border-accent/50 px-4 py-1.5 text-xs text-accent hover:bg-accent hover:text-night">
                        {tr("تعديل", "Edit")}
                      </button>
                      <button type="button" onClick={() => deleteStory(s)} className="rounded-full border border-red-400/40 px-4 py-1.5 text-xs text-red-200 hover:bg-red-500/20">
                        {tr("حذف", "Delete")}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {draft && (
                <form onSubmit={saveStory} className="mt-8 grid gap-5 rounded-3xl border border-accent/30 bg-black/40 p-6 md:grid-cols-2">
                  <h3 className="font-quran text-2xl text-accent md:col-span-2">
                    {editing ? tr("تعديل القصة", "Edit story") : tr("قصة جديدة", "New story")}
                  </h3>
                  <Field label={tr("المعرّف (slug)", "Slug (URL)")} value={draft.slug} onChange={(v) => setDraft({ ...draft, slug: v })} ltr />
                  <Field label={tr("الأيقونة", "Icon")} value={draft.icon} onChange={(v) => setDraft({ ...draft, icon: v })} />
                  <Field label="العنوان (عربي)" value={draft.titleAr} onChange={(v) => setDraft({ ...draft, titleAr: v })} rtl />
                  <Field label="Title (English)" value={draft.titleEn} onChange={(v) => setDraft({ ...draft, titleEn: v })} ltr />
                  <Area label="الملخص (عربي)" value={draft.summaryAr} onChange={(v) => setDraft({ ...draft, summaryAr: v })} rows={2} rtl />
                  <Area label="Summary (English)" value={draft.summaryEn} onChange={(v) => setDraft({ ...draft, summaryEn: v })} rows={2} ltr />
                  <Area label="القصة الكاملة (عربي) — افصل الفقرات بسطر فارغ" value={draft.contentAr} onChange={(v) => setDraft({ ...draft, contentAr: v })} rows={9} rtl />
                  <Area label="Full story (English) — separate paragraphs with a blank line" value={draft.contentEn} onChange={(v) => setDraft({ ...draft, contentEn: v })} rows={9} ltr />
                  <Field label={tr("ترتيب العرض", "Display order")} value={String(draft.sortOrder)} onChange={(v) => setDraft({ ...draft, sortOrder: Number(v) || 0 })} ltr />
                  {formError && <p className="text-sm text-red-300 md:col-span-2">{formError}</p>}
                  <div className="flex flex-wrap gap-3 md:col-span-2">
                    <button type="submit" disabled={busy} className="btn-gold rounded-full px-7 py-2.5 text-sm font-bold text-night disabled:opacity-40">
                      {busy ? tr("جارٍ الحفظ…", "Saving…") : tr("حفظ القصة", "Save story")}
                    </button>
                    <button type="button" onClick={() => { setDraft(null); setEditing(null); }} className="rounded-full border border-white/20 px-6 py-2.5 text-sm text-ivory/80">
                      {tr("إلغاء", "Cancel")}
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, rtl, ltr }: { label: string; value: string; onChange: (v: string) => void; rtl?: boolean; ltr?: boolean }) {
  return (
    <label className="flex flex-col gap-2 text-sm text-ivory/70">
      {label}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        dir={rtl ? "rtl" : ltr ? "ltr" : undefined}
        className="rounded-xl border border-white/15 bg-black/50 px-4 py-2.5 text-ivory focus:border-accent focus:outline-none"
      />
    </label>
  );
}

function Area({ label, value, onChange, rows, rtl, ltr }: { label: string; value: string; onChange: (v: string) => void; rows: number; rtl?: boolean; ltr?: boolean }) {
  return (
    <label className="flex flex-col gap-2 text-sm text-ivory/70">
      {label}
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        dir={rtl ? "rtl" : ltr ? "ltr" : undefined}
        className="rounded-xl border border-white/15 bg-black/50 px-4 py-2.5 leading-relaxed text-ivory focus:border-accent focus:outline-none"
      />
    </label>
  );
}
