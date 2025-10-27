import React from "react";
import { FeatureCenter } from "../components/FeatureCenter";
import { RequireAuth } from "../components/RequireAuth";

export default function FeaturesPage() {
  return (
    <div className="dark-container">
      <div className="section" id="features">
        <div className="text-3xl font-semibold mb-6">Smart Security Features</div>
        <RequireAuth>
          <FeatureCenter />
        </RequireAuth>
      </div>
    </div>
  );
}
