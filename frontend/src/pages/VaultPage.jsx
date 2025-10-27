import React from "react";
import { VaultManager } from "../components/VaultManager";
import { RequireAuth } from "../components/RequireAuth";

export default function VaultPage() {
  return (
    <div className="dark-container">
      <div className="section" id="vault">
        <div className="text-3xl font-semibold mb-6">Secure Vault</div>
        <RequireAuth>
          <VaultManager />
        </RequireAuth>
      </div>
    </div>
  );
}
