type Props = {
  kicker: string;
  title: string;
  description?: string;
  align?: "start" | "center";
};

// Consistent cinematic heading used across all sections.
export function SectionHeader({ kicker, title, description, align = "start" }: Props) {
  const alignClass = align === "center" ? "mx-auto text-center items-center" : "";
  return (
    <div className={`flex max-w-3xl flex-col gap-4 ${alignClass}`}>
      <p className="flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-accent">
        <span className="h-px w-8 bg-accent" />
        {kicker}
      </p>
      <h2 className="font-quran text-4xl leading-tight text-ivory md:text-6xl">{title}</h2>
      {description && <p className="text-base leading-relaxed text-ivory/70 md:text-lg">{description}</p>}
    </div>
  );
}
