import React, { useMemo, useState } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast, Toaster } from "sonner";
import axios from "axios";
import { PageHeader, useTheme } from "../components/PageHeader";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TIERS = [
  { id:'free', name:'Free', m:0, y:0, features:['Basic vault','Local-only mock'], cta:'Start free' },
  { id:'pro', name:'Pro', m:7, y:70, features:['Encrypted vault','Priority email support'], cta:'Upgrade' },
  { id:'family', name:'Family', m:12, y:120, features:['5 seats','Shared vaults'], cta:'Upgrade' },
  { id:'team', name:'Team', m:6, y:60, perSeat:true, features:['Seat-based','Admin controls'], cta:'Contact sales' },
  { id:'enterprise', name:'Enterprise', custom:true, features:['SSO','SOC2','Invoicing'], cta:'Contact sales' },
];

export default function SubscriptionPage() {
  const { isLight, toggleTheme } = useTheme();
  const [cadence, setCadence] = useState('m');
  const [promo, setPromo] = useState('');
  const [seats, setSeats] = useState(5);

  const startCheckout = async (plan) => {
    try {
      const payload = { plan_id: plan.id, seats: plan.perSeat ? seats : undefined, promo_code: promo, cadence: cadence==='m'?'monthly':'annual' };
      const { data } = await axios.post(`${API}/billing/checkout-session`, payload, { withCredentials: true });
      if (data?.url) window.location = data.url; else toast.info('Checkout not configured (mock)');
    } catch { toast('Checkout not configured'); }
  };

  return (
    <>
      <PageHeader onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container pt-16">
      <section className="section">
        <div className="hero">
          <div>
            <h1 className="hero-title">Upgrade to QuantSafe Pro</h1>
            <p className="hero-subtitle">Future‑proof password and identity security with client‑side encryption. Manage teams, seats, and compliance with confidence.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="flex items-center justify-between mb-4">
          <div className="section-title">Choose your plan</div>
          <Tabs value={cadence} onValueChange={setCadence}>
            <TabsList>
              <TabsTrigger value="m">Monthly</TabsTrigger>
              <TabsTrigger value="y">Annual</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="card-grid">
          {TIERS.map(t => (
            <Card key={t.id}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-lg font-semibold">{t.name}</div>
                    <div className="text-white/70 text-sm">{t.custom ? 'Custom' : `$${(cadence==='m'?t.m:t.y).toFixed(0)} ${cadence==='m'?'mo':'yr'}`}{t.perSeat?' / seat':''}</div>
                  </div>
                </div>
                <ul className="mt-3 text-sm text-white/80 list-disc pl-5">
                  {t.features.map((f,i)=>(<li key={i}>{f}</li>))}
                </ul>
                {t.perSeat && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-sm">Seats</span>
                    <Input type="number" min={1} value={seats} onChange={e=>setSeats(parseInt(e.target.value||'1',10))} className="h-10 w-24" />
                  </div>
                )}
                <div className="mt-4 flex gap-2">
                  <Button className="btn-primary" onClick={()=>startCheckout(t)}>{t.cta}</Button>
                  {t.id!=='free' && <Button className="btn-secondary" onClick={()=>toast('Open billing portal (mock)')}>Billing portal</Button>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="section">
        <Card>
          <CardContent className="p-5">
            <div className="text-lg font-semibold">Trial & promotions</div>
            <div className="text-sm text-white/70 mt-1">Try Pro for 14 days. Cancel anytime during trial to avoid charges.</div>
            <div className="mt-3 flex items-center gap-2">
              <Input placeholder="Promo code" value={promo} onChange={e=>setPromo(e.target.value)} className="h-10 w-48" />
              <Button className="btn-secondary" onClick={()=>toast.success('Promo will apply at checkout (mock)')}>Apply</Button>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="section">
        <div className="section-title">Security & privacy</div>
        <div className="text-sm text-white/70">Payments are processed by Stripe. We never store card details. Vault data is end‑to‑end encrypted; server stores ciphertext only.</div>
      </section>

      <section className="section">
        <div className="section-title">Billing FAQ</div>
        <div className="text-sm text-white/80 space-y-2">
          <p><strong>Can I cancel anytime?</strong> Yes, you can cancel from billing portal. Access continues until the end of the term.</p>
          <p><strong>Do you offer team seats?</strong> Yes, seat‑based Team plan with prorated billing on changes.</p>
          <p><strong>Compliance?</strong> SOC2 readiness, signed DPAs for Enterprise.</p>
        </div>
      </section>

      <footer className="footer">
        <div className="text-sm">© {new Date().getFullYear()} QuantSafe · <a className="dark-nav-link" href="#">Privacy</a> · <a className="dark-nav-link" href="#">Terms</a></div>
      </footer>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </>
  );
}
