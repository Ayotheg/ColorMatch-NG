import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNavbar } from "../context/NavbarContext";
import { BrandLockup, GlassBackButton } from "../components/Navbar";
import Button from "../components/Button";

export default function NotFound() {
  const navigate = useNavigate();
  const { setNavbar } = useNavbar();

  useEffect(() => {
    setNavbar({
      left: <GlassBackButton onClick={() => navigate("/step1-room")} />,
      center: <BrandLockup onClick={() => navigate("/saved")} />,
      right: null,
    });
  }, [setNavbar, navigate]);

  return (
    <div className="flex-1 flex flex-col justify-between items-center px-6 py-8 text-center">
      <div />

      <div className="flex flex-col items-center w-full max-w-sm mx-auto">
        {/* Tactile Swatch Stack 404 */}
        <div className="relative w-36 h-36 mb-7 flex items-center justify-center">
          <div className="w-[122px] h-[122px] rounded-[32px] bg-primary-soft -rotate-8 absolute" />
          <div className="w-[122px] h-[122px] rounded-[32px] bg-white/85 backdrop-blur-xl border border-white shadow-lg relative flex flex-col items-center justify-center">
            <span className="font-num text-[40px] font-extrabold text-primary leading-none">
              404
            </span>
            <span className="font-button text-[8.5px] font-bold tracking-[0.08em] uppercase text-text-soft mt-1">
              CODE NOT FOUND
            </span>
          </div>
          <span className="absolute top-1 right-1 w-7 h-7 rounded-[10px] bg-[#88C0E0] border-2 border-white shadow-sm" />
          <span className="absolute bottom-2 left-1.5 w-6 h-6 rounded-[9px] bg-secondary border-2 border-white" />
        </div>

        <h1 className="font-title text-[32px] font-black text-text leading-tight mb-2.5">
          Wrong wall,
          <br />
          <span className="font-brand font-extrabold text-primary">wrong swatch.</span>
        </h1>
        <p className="font-body text-sm text-text-muted leading-relaxed max-w-[280px] mb-7">
          This page doesn't exist or your session refreshed. Let's get you back to the studio.
        </p>

        <div className="w-full max-w-xs mx-auto space-y-2.5">
          <Button label="Start Color Match" onClick={() => navigate("/step1-room")} />
          <button
            type="button"
            onClick={() => navigate("/saved")}
            className="w-full h-12 rounded-full bg-white/80 border border-border text-text font-heading text-sm font-semibold hover:bg-white transition-all cursor-pointer"
          >
            View Saved Palettes
          </button>
        </div>
      </div>

      <p className="font-body text-[11.5px] text-text-soft">
        ColorMatch NG · Earthen Digital Atelier
      </p>
    </div>
  );
}