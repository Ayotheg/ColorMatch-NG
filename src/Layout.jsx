import { Outlet, useLocation } from "react-router-dom";
import NavBar from "./components/Navbar";
import ProgressBar from "./components/ProgressBar";
import BottomDock from "./components/BottomDock";
import { useNavbar } from "./context/NavbarContext";

const PRIMARY_MOBILE_TAB_ROUTES = new Set([
  "/start",
  "/mix",
  "/step1-room",
  "/chat",
  "/catalog",
  "/saved",
  "/profile",
]);

function Layout() {
  const { navbarProps } = useNavbar();
  const { pathname } = useLocation();
  const isFullBleed =
    pathname === "/" ||
    pathname === "/auth" ||
    pathname === "/privacy" ||
    pathname === "/terms";
  const showMobileDock = !isFullBleed && PRIMARY_MOBILE_TAB_ROUTES.has(pathname);

  return (
    <div className="flex-1 min-h-0 flex flex-col relative h-full overflow-hidden bg-white">
      {/* Consistent Top Bar on every app screen */}
      {!isFullBleed && (
        <div className="shrink-0 relative z-30">
          <NavBar hidden={navbarProps?.hidden} />
          <ProgressBar />
        </div>
      )}

      {/* Controlled viewport slot — each screen manages its own inner scroll */}
      <main className="flex-1 min-h-0 flex flex-col relative z-10 overflow-hidden">
        <Outlet />
      </main>

      {/* Consistent Mobile Bottom Tab Bar on all primary workspace tabs */}
      {showMobileDock && <BottomDock />}
    </div>
  );
}

export default Layout;
