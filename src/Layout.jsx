import { Outlet, useLocation } from "react-router-dom";
import NavBar from "./components/Navbar";
import ProgressBar from "./components/ProgressBar";
import { useNavbar } from "./context/NavbarContext";

function Layout() {
  const { navbarProps } = useNavbar();
  const { pathname } = useLocation();
  const isFullBleed = pathname === "/auth";

  return (
    <div className="flex-1 flex flex-col relative h-full overflow-hidden">
      {!isFullBleed && (
        <>
          <div className="ambient-bloom-warm" />
          <div className="ambient-bloom-sage" />
          <div className="ambient-bloom-bottom" />
        </>
      )}

      {!isFullBleed && <NavBar {...navbarProps} />}

      <main
        className={`flex-1 flex flex-col relative z-10 overflow-y-auto overflow-x-hidden scrollbar-none ${
          isFullBleed ? "h-full" : ""
        }`}
      >
        {!isFullBleed && <ProgressBar />}
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;