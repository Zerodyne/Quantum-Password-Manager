import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Moon, Sun } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export function PageHeader({ isLight, onToggleTheme }) {
  const { user } = useAuth();
  const me = user;
  
  return (
    <header className="dark-header">
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-3">
          <img className="dark-logo" src="https://avatars.githubusercontent.com/in/1201222?s=60&u=2686cf91179bbafbc7a71bfbc43004cf9ae1acea&v=4" alt="QuantSafe" />
          <span className="text-xl font-semibold">QuantSafe</span>
        </Link>
      </div>
      <nav className="dark-nav">
        <Link to="/security" className="dark-nav-link">Security</Link>
        <Link to="/vault" className="dark-nav-link">Vault</Link>
        <Link to="/features" className="dark-nav-link">Features</Link>
        <Link to="/settings" className="dark-nav-link">Settings</Link>
        <Link to="/faq" className="dark-nav-link">FAQ</Link>
        <Link to="/profile" className="dark-nav-link">Profile</Link>
        <Link to="/pricing" className="dark-nav-link">Pricing</Link>
        {me ? (
          <div className="flex items-center gap-3 ml-2">
            <div className="text-sm text-white/80 hidden md:block">Hi, {me.username || me.name || me.email}</div>
            <div className="w-8 h-8 rounded-full bg-white/10 border border-[color:var(--border-subtle)] flex items-center justify-center text-xs">{(me.username||me.email||'U').charAt(0).toUpperCase()}</div>
          </div>
        ) : null}
        <Button variant="ghost" onClick={onToggleTheme} aria-label="Toggle theme">
          {isLight ? <Moon size={18} /> : <Sun size={18} />}
        </Button>
      </nav>
    </header>
  );
}

export function useTheme() {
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

  return { isLight, toggleTheme };
}
