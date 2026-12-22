import "server-only";

import { asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { prophetStories } from "@/db/schema";

export type Story = typeof prophetStories.$inferSelect;

export type StoryInput = {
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

const SEED: StoryInput[] = [
  {
    slug: "adam",
    icon: "🌍",
    sortOrder: 1,
    titleAr: "آدم عليه السلام",
    titleEn: "Prophet Adam",
    summaryAr: "أبو البشر، خلقه الله بيده وأسجد له الملائكة، وعلّمه الأسماء كلها.",
    summaryEn: "The father of humanity, created by Allah's hand and taught the names of all things.",
    contentAr:
      "خلق الله آدم عليه السلام من طين، ونفخ فيه من روحه، وأسجد له الملائكة تكريماً له، وعلّمه الأسماء كلها فكان أول الأنبياء.\n\nأسكنه الله الجنة ونهاه عن الاقتراب من شجرة بعينها، فوسوس له الشيطان حتى أكل منها، فأهبطه الله إلى الأرض مع زوجه حواء، فتابا إلى ربهما فتاب عليهما.\n\nوهذه القصة تعلّمنا أن الإنسان قد يخطئ، وأن باب التوبة مفتوح دائماً لمن صدق في الرجوع إلى الله.",
    contentEn:
      "Allah created Adam (peace be upon him) from clay, breathed into him of His spirit, and commanded the angels to prostrate to him in honour. He taught him the names of all things, making him the first of the prophets.\n\nAllah placed Adam and his wife Hawwa in Paradise and forbade them from approaching one particular tree. Shaytan whispered to them until they ate from it, and they were sent down to the earth. They repented sincerely, and Allah accepted their repentance.\n\nThis story teaches us that humans make mistakes, and that the door of repentance is always open to those who return to Allah sincerely.",
  },
  {
    slug: "nuh",
    icon: "⛵",
    sortOrder: 2,
    titleAr: "نوح عليه السلام",
    titleEn: "Prophet Nuh (Noah)",
    summaryAr: "دعا قومه إلى التوحيد ألف سنة إلا خمسين عاماً، فنجّاه الله في السفينة.",
    summaryEn: "He called his people to monotheism for nearly a thousand years and was saved in the ark.",
    contentAr:
      "دعا نوح عليه السلام قومه إلى توحيد الله ألف سنة إلا خمسين عاماً، فلم يؤمن معه إلا قليل، وكان قومه يسخرون منه ويستكبرون عن دعوته.\n\nأمره الله أن يصنع السفينة بأعين الله ووحيه، فصنعها، وكلما مرّ عليه ملأ من قومه سخروا منه، فقال: إن تسخروا منا فإنا نسخر منكم.\n\nفلما جاء أمر الله وفار التنور، حمل فيها من كل زوجين اثنين، ومن آمن معه، فنجّاهم الله وأغرق المكذبين.",
    contentEn:
      "Prophet Nuh (Noah) called his people to worship Allah alone for nine hundred and fifty years. Only a few believed, and the rest mocked him and rejected his message.\n\nAllah commanded him to build an ark under His watchful eye. As he built it, the arrogant leaders of his people laughed at him, and he replied that if they mocked, he would mock them in turn.\n\nWhen Allah's command came and the flood erupted, Nuh carried pairs of every kind and the believers into the ark. Allah saved them and drowned those who denied.",
  },
  {
    slug: "ibrahim",
    icon: "🔥",
    sortOrder: 3,
    titleAr: "إبراهيم عليه السلام",
    titleEn: "Prophet Ibrahim (Abraham)",
    summaryAr: "خليل الرحمن، حطّم الأصنام، ورفع مع ابنه إسماعيل قواعد البيت الحرام.",
    summaryEn: "The Friend of the Most Merciful, who broke the idols and raised the Kaaba with his son Isma'il.",
    contentAr:
      "نشأ إبراهيم عليه السلام في قوم يعبدون الأصنام، فبحث بعقله عن الحق حتى هداه الله، ثم حطّم أصنامهم إلا كبيراً لهم، فلما عادوا سألوه فأحال عليه.\n\nولما ألقوه في النار قال الله: يا نار كوني برداً وسلاماً على إبراهيم، فكانت نعمة وسلاماً عليه.\n\nثم أمره الله ببناء الكعبة المشرفة مع ابنه إسماعيل عليهما السلام، فرفعا القواعد من البيت وهما يدعوان: ربنا تقبّل منا إنك أنت السميع العليم.",
    contentEn:
      "Ibrahim (peace be upon him) grew up among a people who worshipped idols. He reflected with his mind until Allah guided him, then he broke their idols, sparing only the biggest.\n\nWhen they threw him into a great fire, Allah said: \"O fire, be cool and safe for Ibrahim.\" It became a mercy and peace for him.\n\nAllah then commanded him to raise the Kaaba together with his son Isma'il. They laid its foundations while praying: \"Our Lord, accept this from us. Indeed You are the All-Hearing, the All-Knowing.\"",
  },
  {
    slug: "yusuf",
    icon: "🌙",
    sortOrder: 4,
    titleAr: "يوسف عليه السلام",
    titleEn: "Prophet Yusuf (Joseph)",
    summaryAr: "رؤيا الكواكب والشمس والقمر، والصبر على الابتلاء حتى التمكين في الأرض.",
    summaryEn: "From a dream of stars, the sun and the moon, through trials and patience, to authority in the land.",
    contentAr:
      "رأى يوسف عليه السلام في منامه أحد عشر كوكباً والشمس والقمر له ساجدين، فقصّ رؤياه على أبيه يعقوب الذي حذّره من كيد إخوته.\n\nألقاه إخوته في الجب، ثم بيع في مصر، ونشأ في بيت العزيز، وراودته امرأة العزيز عن نفسه فاستعصم بالله، ثم سُجن ظلماً، فكان في السجن يدعو إلى التوحيد ويفسّر الرؤى.\n\nثم فسّر رؤيا الملك وأصبح على خزائن الأرض، ولما التقى بإخوته عفا عنهم وقال: لا تثريب عليكم اليوم، يغفر الله لكم وهو أرحم الراحمين.",
    contentEn:
      "Yusuf (peace be upon him) saw in a dream eleven stars, the sun and the moon bowing to him. He told his father Ya'qub, who warned him to keep the dream away from his brothers.\n\nHis brothers threw him into a well, and he was later sold in Egypt and raised in a noble household. When he resisted a temptation and chose to fear Allah, he was unjustly imprisoned, where he called people to worship Allah and interpreted dreams.\n\nHe was eventually given authority over the storehouses of the land. When he met his brothers again, he forgave them: \"No blame upon you today. May Allah forgive you, for He is the Most Merciful.\"",
  },
  {
    slug: "musa",
    icon: "🌊",
    sortOrder: 5,
    titleAr: "موسى عليه السلام",
    titleEn: "Prophet Musa (Moses)",
    summaryAr: "كليم الله، أنقذ بني إسرائيل من فرعون وانفلق له البحر بإذن الله.",
    summaryEn: "The one who spoke with Allah, who led the Children of Israel out of Pharaoh's grip as the sea parted.",
    contentAr:
      "وُلد موسى عليه السلام في زمن فرعون الذي كان يذبح أبناء بني إسرائيل، فألهم الله أمه أن تضعه في تابوت وتلقيه في اليم، فالتقطه آل فرعون، فكان في قصره ربيباً.\n\nولما بلغ أشدّه آتاه الله الحكمة والعلم، وكلّمه الله على جبل الطور، وأرسله إلى فرعون ومعه أخوه هارون، فدعواه إلى التوحيد والعدل، فأبى واستكبر.\n\nفأمر الله موسى أن يخرج ببني إسرائيل ليلاً، فلحقهم فرعون، فضرب موسى البحر بعصاه فانفلق، فعبر موسى ومن معه، وأغرق الله فرعون وجنوده.",
    contentEn:
      "Musa (peace be upon him) was born when Pharaoh was killing the sons of the Children of Israel. Allah inspired his mother to place him in a chest and set it on the river. Pharaoh's family found him and raised him in the palace.\n\nWhen he reached maturity, Allah gave him wisdom and spoke to him at Mount Tur. He was sent to Pharaoh with his brother Harun to call for justice and monotheism, but Pharaoh refused and arrogantly rejected the call.\n\nAllah commanded Musa to leave Egypt with his people at night. Pharaoh pursued them, but Musa struck the sea with his staff and it split apart. Musa and his people crossed safely, and Allah drowned Pharaoh and his army.",
  },
  {
    slug: "muhammad",
    icon: "🕋",
    sortOrder: 6,
    titleAr: "محمد ﷺ خاتم الأنبياء",
    titleEn: "Prophet Muhammad ﷺ",
    summaryAr: "خاتم النبيين والمرسلين، بُعث رحمةً للعالمين، ونزل عليه القرآن الكريم.",
    summaryEn: "The Seal of the Prophets, sent as a mercy to all the worlds, to whom the Qur'an was revealed.",
    contentAr:
      "وُلد النبي محمد ﷺ في مكة المكرمة من قبيلة قريش، وعُرف بين قومه بالصدق والأمانة حتى لقّبوه بالصادق الأمين.\n\nنزل عليه الوحي في غار حراء، وكانت أول آياته: اقرأ باسم ربك الذي خلق. فصبر على أذى قومه ثلاث عشرة سنة في مكة، ثم هاجر إلى المدينة المنورة، وأسّس دولة العدل والرحمة.\n\nقال ﷺ: «إنما بُعثتُ لأتمّم مكارم الأخلاق».",
    contentEn:
      "The Prophet Muhammad ﷺ was born in Makkah into the tribe of Quraysh. He was known among his people for honesty and trustworthiness, and they called him \"Al-Amin\", the trustworthy.\n\nThe revelation came to him in the cave of Hira, beginning with the words: \"Read in the name of your Lord who created.\" He endured the harm of his people for thirteen years in Makkah, then migrated to Madinah, where he established a society built on justice and mercy.\n\nHe ﷺ said: \"I was sent only to perfect good character.\"",
  },
];

// Inserts the default stories the first time the table is empty.
async function ensureSeeded() {
  const [row] = await db.select({ value: count() }).from(prophetStories);
  if (Number(row?.value ?? 0) === 0) {
    await db.insert(prophetStories).values(SEED);
  }
}

export async function listStories(): Promise<Story[]> {
  await ensureSeeded();
  return db.select().from(prophetStories).orderBy(asc(prophetStories.sortOrder), asc(prophetStories.id));
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Validates and normalises the payload sent by the admin dashboard.
export function parseStoryInput(body: unknown): { ok: true; data: StoryInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid payload" };
  const b = body as Record<string, unknown>;
  const slug = clean(b.slug, 120)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const data: StoryInput = {
    slug,
    icon: clean(b.icon, 16) || "✦",
    titleAr: clean(b.titleAr, 200),
    titleEn: clean(b.titleEn, 200),
    summaryAr: clean(b.summaryAr, 600),
    summaryEn: clean(b.summaryEn, 600),
    contentAr: clean(b.contentAr, 20000),
    contentEn: clean(b.contentEn, 20000),
    sortOrder: Number.isFinite(Number(b.sortOrder)) ? Math.trunc(Number(b.sortOrder)) : 0,
  };
  if (!data.slug) return { ok: false, error: "Slug is required" };
  if (!data.titleAr && !data.titleEn) return { ok: false, error: "A title is required" };
  return { ok: true, data };
}

export async function getStoryBySlug(slug: string): Promise<Story | null> {
  await ensureSeeded();
  const [story] = await db.select().from(prophetStories).where(eq(prophetStories.slug, slug)).limit(1);
  return story ?? null;
}
