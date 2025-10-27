import React, { useState, useEffect } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { securityStack } from "../mock";
import { Toaster } from "sonner";

function Header({ onToggleTheme, isLight }) {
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

export default function SecurityPage() {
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
    <>
      <Header onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container">
        <div className="section" id="security">
          <div className="text-3xl font-semibold mb-6">Security Features</div>
          <div className="grid md:grid-cols-2 gap-6">
            {securityStack.map((feature, i) => (
              <Card key={i} className="hover-card">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{feature.icon}</div>
                    <div className="flex-1">
                      <div className="text-xl font-semibold mb-2">{feature.title}</div>
                      <div className="text-white/70 text-sm">{feature.description}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </>
  );
}
