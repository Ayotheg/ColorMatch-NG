import { useRef } from "react";
import LandingNav from "../components/landing/LandingNav";
import LandingHero from "../components/landing/LandingHero";
import CatalogDemo from "../components/landing/CatalogDemo";
import MatchiDemo from "../components/landing/MatchiDemo";
import FeatureGrid from "../components/landing/FeatureGrid";
import LandingFaq from "../components/landing/LandingFaq";
import LandingFooter from "../components/landing/LandingFooter";

export default function Landing() {
  const scrollContainerRef = useRef(null);

  const handleJumpTo = (elementId) => {
    const target = document.getElementById(elementId);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      ref={scrollContainerRef}
      data-testid="landing-page"
      className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-smooth bg-bg relative"
    >
      {/* Subtle Earthen Digital Atelier ambient blooms */}
      <div className="ambient-bloom-warm" />
      <div className="ambient-bloom-sage" />

      <div className="relative z-10 flex flex-col min-h-full">
        <LandingNav onJumpTo={handleJumpTo} />

        <LandingHero onJumpTo={handleJumpTo} />

        <CatalogDemo />

        <MatchiDemo />

        <FeatureGrid />

        <LandingFaq />

        <LandingFooter onJumpTo={handleJumpTo} />
      </div>
    </div>
  );
}
