import { Outlet, useLocation } from "react-router-dom";
import NavBar from "./components/Navbar";
import ProgressBar from "./components/ProgressBar";
import { useNavbar } from "./context/NavbarContext";

function Layout() {
  const { navbarProps } = useNavbar();
  const { pathname } = useLocation();
  const isFullBleed =
    pathname === "/" ||
    pathname === "/auth" ||
    pathname === "/privacy" ||
    pathname === "/terms";
  const isQuizStep = pathname.startsWith("/step") || pathname === "/exterior";
  const isCleanStudio = isQuizStep || pathname === "/results";

  return (
    <div
      className={`flex-1 min-h-0 flex flex-col relative h-full overflow-hidden ${
        isCleanStudio ? "bg-white" : ""
      }`}
    >
      {!isFullBleed && !isCleanStudio && (
        <>
          <div className="ambient-bloom-warm" />
          <div className="ambient-bloom-sage" />
          <div className="ambient-bloom-bottom" />
        </>
      )}

      {/* Top chrome: on quiz steps & results, hide the floating navbar on mobile so the slim studio header owns the top */}
      {!isFullBleed && (
        <div className="shrink-0 relative z-30">
          <div className={isCleanStudio ? "hidden md:block" : ""}>
            <NavBar {...navbarProps} />
          </div>
          <ProgressBar />
        </div>
      )}

      {/* Controlled viewport slot — each screen manages its own inner scroll + pinned bottom CTA/dock */}
      <main className="flex-1 min-h-0 flex flex-col relative z-10 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
