import React, { useMemo } from "react";
import { Progress } from "../components/ui/progress";

export const StrengthMeter = ({ value }) => {
  const score = useMemo(() => {
    if (!value) return 0;
    let s = 0;
    if (value.length >= 12) s += 30; else if (value.length >= 8) s += 15;
    if (/[A-Z]/.test(value)) s += 15;
    if (/[a-z]/.test(value)) s += 15;
    if (/[0-9]/.test(value)) s += 20;
    if (/[^A-Za-z0-9]/.test(value)) s += 20;
    return Math.min(s, 100);
  }, [value]);

  const color = score >= 80 ? "#00C853" : score >= 50 ? "#FFD600" : "#FF5252";

  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-white/70">Strength</span>
        <span style={{ color }}>{score}</span>
      </div>
      <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 8, padding: 2 }}>
        <div style={{ width: `${score}%`, height: 8, borderRadius: 6, background: color, transition: "width 0.25s ease" }} />
      </div>
    </div>
  );
};
