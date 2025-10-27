import React from "react";
import { VaultManager } from "../components/VaultManager";
import { RequireAuth } from "../components/RequireAuth";
import { PageHeader, useTheme } from "../components/PageHeader";
import { Toaster } from "sonner";

export default function VaultPage() {
  const { isLight, toggleTheme } = useTheme();

  return (
    <>
      <PageHeader onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container">
        <div className="section" id="vault">
          <div className="text-3xl font-semibold mb-6">Secure Vault</div>
          <RequireAuth>
            <VaultManager />
          </RequireAuth>
        </div>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </>
  );
}