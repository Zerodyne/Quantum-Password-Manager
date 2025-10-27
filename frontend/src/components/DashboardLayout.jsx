import React, { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { PageHeader, useTheme } from "./PageHeader";
import { Toaster } from "sonner";
import { 
  KeySquare, 
  Fingerprint, 
  CreditCard, 
  Contact, 
  Wifi, 
  Wallet, 
  User, 
  Link as LinkIcon, 
  Heart, 
  StickyNote 
} from "lucide-react";

const sidebarItems = [
  { key: "passwords", name: "Passwords", icon: KeySquare, path: "/vault/passwords" },
  { key: "passkeys", name: "Passkeys", icon: Fingerprint, path: "/vault/passkeys" },
  { key: "cards", name: "Credit Cards", icon: CreditCard, path: "/vault/cards" },
  { key: "contacts", name: "Contacts", icon: Contact, path: "/vault/contacts" },
  { key: "wifi", name: "Wi-Fi", icon: Wifi, path: "/vault/wifi" },
  { key: "crypto", name: "Crypto Wallets", icon: Wallet, path: "/vault/crypto" },
  { key: "usernames", name: "Username/Email", icon: User, path: "/vault/usernames" },
  { key: "urls", name: "URLs", icon: LinkIcon, path: "/vault/urls" },
  { key: "medical", name: "Medical", icon: Heart, path: "/vault/medical" },
  { key: "notes", name: "Secure Notes", icon: StickyNote, path: "/vault/notes" },
];

export function DashboardLayout({ children }) {
  const { isLight, toggleTheme } = useTheme();
  const location = useLocation();

  return (
    <>
      <PageHeader onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="flex h-screen pt-16">
        {/* Left Sidebar */}
        <aside className="w-64 border-r border-[color:var(--border)] bg-[color:var(--card)] overflow-y-auto">
          <div className="p-4">
            <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">
              Vault Categories
            </h2>
            <nav className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.key}
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      isActive
                        ? "bg-[color:var(--primary)] text-white font-medium"
                        : "text-white/70 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-[color:var(--background)]">
          {children || <Outlet />}
        </main>
      </div>
      <Toaster richColors theme={isLight ? "light" : "dark"} />
    </>
  );
}
