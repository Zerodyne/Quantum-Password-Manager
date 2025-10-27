import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Toaster } from "sonner";

export default function Layout({ children }) {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("qp_theme");
    if (stored === "light") {
      setIsLight(true);
      document.documentElement.classList.add("light");
    }
  }, []);

  const toggleTheme = () => {
    setIsLight(!isLight);
    if (!isLight) {
      document.documentElement.classList.add("light");
      localStorage.setItem("qp_theme", "light");
    } else {
      document.documentElement.classList.remove("light");
      localStorage.setItem("qp_theme", "dark");
    }
  };

  return (
    <div>
      {children ? React.cloneElement(children, { onToggleTheme: toggleTheme, isLight }) : <Outlet context={{ onToggleTheme: toggleTheme, isLight }} />}
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </div>
  );
}
