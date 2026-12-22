import { Hero } from "@/components/Hero";
import { MeditationSection } from "@/components/MeditationSection";
import { PrayerTimes } from "@/components/PrayerTimes";
import { ProphetStories } from "@/components/ProphetStories";
import { QuranTeaser } from "@/components/QuranTeaser";
import { RadioSection } from "@/components/RadioSection";
import { RamadanCountdown } from "@/components/RamadanCountdown";
import { listStories } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const stories = await listStories();

  return (
    <main>
      <Hero />
      <QuranTeaser />
      <PrayerTimes />
      <RamadanCountdown />
      <RadioSection />
      <ProphetStories
        stories={stories.map((s) => ({
          slug: s.slug,
          icon: s.icon,
          titleAr: s.titleAr,
          titleEn: s.titleEn,
          summaryAr: s.summaryAr,
          summaryEn: s.summaryEn,
        }))}
      />
      <MeditationSection />
    </main>
  );
}
