import {
  Compass,
  SwatchBook,
  Camera,
  Home,
  Share2,
  Cloud,
} from "lucide-react";

const FEATURES = [
  {
    icon: Compass,
    tone: "primary",
    title: "6-Step Room Studio",
    description:
      "Answer six quick questions about your room, light, tiles, and concerns for a tailored palette in under a minute.",
  },
  {
    icon: SwatchBook,
    tone: "secondary",
    title: "70 Verified Nigerian Shades",
    description:
      "Every code is pulled from real Finecoat/Shield and Prestige physical charts across Emulsion, Satin, Texcoat, and Gloss.",
  },
  {
    icon: Camera,
    tone: "primary",
    title: "Matchi AI Photo Match",
    description:
      "Snap or upload a photo of your space and let Matchi recommend harmonious wall, ceiling, and accent pairings.",
  },
  {
    icon: Home,
    tone: "secondary",
    title: "Room, House & Trim Models",
    description:
      "Preview interior walls, exterior facades, and glossy doors & windows live before paying for a single tin.",
  },
  {
    icon: Share2,
    tone: "primary",
    title: "Walk-In Shop Slip",
    description:
      "Export a crisp PNG slip or share exact codes and standard tin sizes (4L & 20L) straight to your painter or dealer.",
  },
  {
    icon: Cloud,
    tone: "secondary",
    title: "Saved Palettes Sync",
    description:
      "Use ColorMatch as a guest or sign in with Google to keep every room's palette synced across your devices.",
  },
];

export default function FeatureGrid() {
  return (
    <section
      id="features"
      data-testid="landing-features"
      className="px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 border-t border-border/70"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-[560px] mb-8 sm:mb-10">
          <p className="font-button text-[10px] sm:text-[11px] font-bold tracking-[0.12em] uppercase text-primary mb-2">
            BUILT FOR NIGERIAN SPACES
          </p>
          <h2 className="font-title text-[28px] sm:text-[36px] lg:text-[42px] font-black leading-[1.08] tracking-tight text-text mb-3">
            Everything you need before visiting the paint shop.
          </h2>
          <p className="font-body text-sm sm:text-[15.5px] text-text-muted leading-relaxed">
            No foreign paint names you can&apos;t find locally. Just clear codes,
            honest finishes, and instant previews.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            const isPrimary = feature.tone === "primary";
            return (
              <div
                key={feature.title}
                className="atelier-card rounded-[24px] p-5 sm:p-6 flex flex-col"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
                    isPrimary
                      ? "bg-primary-soft text-primary"
                      : "bg-secondary-light text-secondary"
                  }`}
                >
                  <Icon size={19} strokeWidth={2} />
                </div>
                <h3 className="font-title text-[16.5px] sm:text-[17.5px] font-extrabold text-text mb-1.5">
                  {feature.title}
                </h3>
                <p className="font-body text-[13.5px] text-text-muted leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
