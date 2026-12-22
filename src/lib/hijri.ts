// Hijri (Islamic) calendar helpers based on the Umm al-Qura calendar via Intl.
// Works both on the server and in the browser.

export type Season = "default" | "ramadan" | "eid-fitr" | "eid-adha";
export type SeasonSetting = "auto" | Season;

export const SEASONS: Season[] = ["default", "ramadan", "eid-fitr", "eid-adha"];

const DAY_MS = 24 * 60 * 60 * 1000;

const hijriFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

export function hijriParts(date: Date = new Date()) {
  const parts = hijriFormatter.formatToParts(date);
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { year: read("year"), month: read("month"), day: read("day") };
}

// Ramadan = 9th month, Eid al-Fitr = 1-3 Shawwal, Eid al-Adha = 9-13 Dhu al-Hijjah.
export function seasonFor(date: Date = new Date()): Season {
  const { month, day } = hijriParts(date);
  if (month === 9) return "ramadan";
  if (month === 10 && day <= 3) return "eid-fitr";
  if (month === 12 && day >= 9 && day <= 13) return "eid-adha";
  return "default";
}

// Returns local midnight of the next date that matches the given Hijri month/day (today included).
export function findNextHijriDate(month: number, day: number, from: Date = new Date()): Date {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 800; i++) {
    const candidate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const parts = hijriParts(candidate);
    if (parts.month === month && parts.day === day) return candidate;
  }
  return start;
}

export function msUntil(target: Date, now: Date = new Date()) {
  return Math.max(0, target.getTime() - now.getTime());
}

export function splitDuration(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, dayMs: DAY_MS };
}
