import React from "react";
import { FeatureCenter } from "../components/FeatureCenter";
import { RequireAuth } from "../components/RequireAuth";
import { PageHeader, useTheme } from "../components/PageHeader";
import { Toaster } from "sonner";

export default function FeaturesPage() {
  const { isLight, toggleTheme } = useTheme();

  return (
    <>
      <PageHeader onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container">
        <div className="section" id="features">
          <div className="text-3xl font-semibold mb-6">Smart Security Features</div>
          <RequireAuth>
            <FeatureCenter />
          </RequireAuth>
        </div>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </>
  );
}