import type { ReactNode } from "react";

type Props = {
  src: string;
  // Dims the footage so foreground text stays readable.
  intensity?: "soft" | "strong";
  className?: string;
  children?: ReactNode;
};

// Full-bleed looping video background with cinematic grading, grain and vignette.
export function CinematicBg({ src, intensity = "strong", className = "", children }: Props) {
  const shade =
    intensity === "strong"
      ? "bg-gradient-to-b from-[#04060b]/85 via-[#04060b]/65 to-[#04060b]"
      : "bg-gradient-to-b from-[#04060b]/70 via-[#04060b]/50 to-[#04060b]/95";

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <video
        className="cinematic-video absolute inset-0 h-full w-full object-cover"
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      />
      <div className={`absolute inset-0 ${shade}`} />
      <div className="absolute inset-0 vignette" />
      <div className="film-grain absolute inset-0" />
      {children}
    </div>
  );
}
