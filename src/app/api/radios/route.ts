export const dynamic = "force-dynamic";

type RawRadio = { id: number; name: string; url: string };

// Proxies the public mp3quran.net radio directory (cached for one hour).
export async function GET() {
  try {
    const res = await fetch("https://mp3quran.net/api/v3/radios?language=ar", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`Upstream ${res.status}`);
    const data = (await res.json()) as { radios?: RawRadio[] };
    const radios = (data.radios ?? [])
      .filter((r) => r.url && r.name)
      .map((r) => ({ id: r.id, name: r.name.trim(), url: r.url }));
    return Response.json({ radios });
  } catch {
    return Response.json({ radios: [], error: "Radio directory is unavailable right now" }, { status: 502 });
  }
}
