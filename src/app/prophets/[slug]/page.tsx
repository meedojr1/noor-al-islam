import { notFound } from "next/navigation";
import { StoryView } from "@/components/StoryView";
import { getStoryBySlug } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function ProphetStoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) notFound();

  return (
    <StoryView
      story={{
        slug: story.slug,
        icon: story.icon,
        titleAr: story.titleAr,
        titleEn: story.titleEn,
        summaryAr: story.summaryAr,
        summaryEn: story.summaryEn,
        contentAr: story.contentAr,
        contentEn: story.contentEn,
      }}
    />
  );
}
