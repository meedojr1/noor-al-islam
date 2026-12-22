import { Mushaf } from "@/components/Mushaf";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "المصحف الشريف | Noor Al-Islam",
  description: "Read the Holy Quran with translation, tafsir and recitations from many reciters.",
};

export default async function QuranPage({ searchParams }: { searchParams: Promise<{ surah?: string }> }) {
  const { surah } = await searchParams;
  const initialSurah = Math.min(114, Math.max(1, Number(surah) || 1));
  return <Mushaf initialSurah={initialSurah} />;
}
