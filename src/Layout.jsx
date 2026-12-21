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

  return (
    <div className="flex-1 min-h-0 flex flex-col relative h-full overflow-hidden">
      {!isFullBleed && (
        <>
          <div className="ambient-bloom-warm" />
          <div className="ambient-bloom-sage" />
          <div className="ambient-bloom-bottom" />
        </>
      )}

      {/* Firmly pinned Liquid Glass Top Navbar & ProgressBar — never scrolls away */}
      {!isFullBleed && (
        <div className="shrink-0 relative z-30">
          <NavBar {...navbarProps} />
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