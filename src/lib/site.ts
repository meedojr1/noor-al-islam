import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { seasonFor, type Season, type SeasonSetting } from "@/lib/hijri";

const SEASON_KEY = "season";

const VALID_SETTINGS: SeasonSetting[] = ["auto", "default", "ramadan", "eid-fitr", "eid-adha"];

export function isSeasonSetting(value: unknown): value is SeasonSetting {
  return typeof value === "string" && (VALID_SETTINGS as string[]).includes(value);
}

export async function getSeasonSetting(): Promise<SeasonSetting> {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.key, SEASON_KEY)).limit(1);
  return isSeasonSetting(row?.value) ? (row.value as SeasonSetting) : "auto";
}

export async function setSeasonSetting(value: SeasonSetting) {
  await db
    .insert(siteSettings)
    .values({ key: SEASON_KEY, value, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value, updatedAt: new Date() },
    });
}

// The season actually shown to visitors: the admin's choice, or the Hijri calendar when set to auto.
export async function getEffectiveSeason(): Promise<{ setting: SeasonSetting; season: Season }> {
  const setting = await getSeasonSetting();
  const season: Season = setting === "auto" ? seasonFor(new Date()) : setting;
  return { setting, season };
}
