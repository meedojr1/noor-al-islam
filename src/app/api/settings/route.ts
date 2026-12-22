import { isAdminRequest } from "@/lib/admin";
import { getEffectiveSeason, getSeasonSetting, isSeasonSetting, setSeasonSetting } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const { setting, season } = await getEffectiveSeason();
  return Response.json({ setting, season });
}

// Admin-only: choose the visual season (auto follows the Hijri calendar).
export async function PUT(request: Request) {
  if (!(await isAdminRequest())) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { season?: unknown } | null;
  if (!body || !isSeasonSetting(body.season)) {
    return Response.json({ ok: false, error: "Invalid season" }, { status: 400 });
  }
  await setSeasonSetting(body.season);
  const current = await getSeasonSetting();
  const effective = await getEffectiveSeason();
  return Response.json({ ok: true, setting: current, season: effective.season });
}
