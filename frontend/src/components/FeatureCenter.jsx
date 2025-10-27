import React, { useMemo, useState } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../components/ui/sheet";
import { toast } from "sonner";
import { computeVaultHealth } from "../storage/localVault";
import { Shield, AlertTriangle, Search, Cpu, Brain, Eye, Radar, Copy } from "lucide-react";
import { smartFeatures } from "../mock";

const Icons = { Shield, AlertTriangle, Search, Cpu, Brain, Eye, Radar };

function PasswordHealthPanel() {
  const { results, weak, moderate, strong } = useMemo(() => computeVaultHealth(), []);
  return (
    <div className="space-y-3">
      <div className="text-sm text-white/70">Analyzed {results.length} passwords.</div>
      <div className="flex gap-3 text-sm">
        <span className="status-badge"><span className="badge-red">●</span> Weak: {weak.length}</span>
        <span className="status-badge"><span className="badge-yellow">●</span> Moderate: {moderate.length}</span>
        <span className="status-badge"><span className="badge-green">●</span> Strong: {strong.length}</span>
      </div>
      <div className="space-y-2">
        {results.map(r => (
          <div key={r.id} className="text-xs text-white/80 p-2 rounded-md border border-[color:var(--border-subtle)] bg-white/5">
            <div className="font-medium">{r.username || r.url || r.id}</div>
            <div>Score: {r.score}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-white/60">Note: Local-only scan. Breach checks are mocked; no external calls.</p>
    </div>
  );
}

function PQCGeneratorPanel() {
  const [len, setLen] = useState(32);
  const [out, setOut] = useState("");
  const generate = () => {
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    const hex = Array.from(arr).map(b=>b.toString(16).padStart(2,'0')).join("");
    setOut(hex);
  };
  const copy = async () => { if (!out) return; await navigator.clipboard.writeText(out); toast.success("Copied"); };
  return (
    <div className="space-y-3">
      <div className="text-sm">Length (bytes)</div>
      <Input type="number" min={16} max={64} value={len} onChange={e=>setLen(parseInt(e.target.value||"32",10))} className="w-32" />
      <div className="text-xs text-white/60">This is a strong CSPRNG output. PQC/HYBRID key derivation is mocked here for demo.</div>
      <div className="p-2 rounded-md border border-[color:var(--border-subtle)] break-all bg-white/5 min-h-[64px]">{out || "Click Generate"}</div>
      <div className="flex gap-2">
        <Button className="btn-primary" onClick={generate}>Generate</Button>
        <Button className="btn-secondary" onClick={copy}><Copy size={16}/> Copy</Button>
      </div>
    </div>
  );
}

function FeatureSheet({ feature }) {
  let content = null;
  if (feature.title === "Password Health") content = <PasswordHealthPanel/>;
  else if (feature.title === "PQC Generator") content = <PQCGeneratorPanel/>;
  else content = <div className="text-white/80 text-sm">This feature is a mocked preview. Full integration will include feeds, k‑anonymity checks, and migration flows as per the spec.</div>;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="btn-secondary">Open</Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[520px]">
        <SheetHeader>
          <SheetTitle>{feature.title}</SheetTitle>
        </SheetHeader>
        <div className="mt-4">
          {content}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export const FeatureCenter = () => {
  return (
    <section id="features" className="section">
      <h2 className="section-title">Smart Security Features</h2>
      <div className="card-grid mt-6">
        {smartFeatures.map((f, i) => {
          const Ico = Icons[f.icon] || Shield;
          return (
            <div key={i} className="card">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Ico size={22} className="text-white/90" />
                  <div className="font-semibold">{f.title}</div>
                </div>
                <FeatureSheet feature={f} />
              </div>
              <p className="mt-2 text-white/70 text-sm">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
