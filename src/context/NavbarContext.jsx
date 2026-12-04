import { createContext, useContext, useState, useCallback } from "react";

const NavbarContext = createContext(null);

export function NavbarProvider({ children }) {
  const [navbarProps, setNavbarProps] = useState({
    left: null,
    center: null,
    right: null,
    hidden: false,
    dark: false,
  });

  const setNavbar = useCallback((props) => {
    setNavbarProps({
      left: null,
      center: null,
      right: null,
      hidden: false,
      dark: false,
      ...props,
    });
  }, []);

  return (
    <NavbarContext.Provider value={{ navbarProps, setNavbar }}>
      {children}
    </NavbarContext.Provider>
  );
}

export function useNavbar() {
  const ctx = useContext(NavbarContext);
  if (!ctx) throw new Error("useNavbar must be used within a NavbarProvider");
  return ctx;
}
