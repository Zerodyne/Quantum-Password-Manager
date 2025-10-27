import React, { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./components/ui/accordion";
import { Input } from "./components/ui/input";
import { Slider } from "./components/ui/slider";
import { Switch } from "./components/ui/switch";
import {
  Shield, KeySquare, Fingerprint, CreditCard, ClipboardCheck, Wifi,
  Wallet, Lock, Globe, Activity, Notebook, AlertTriangle, Cpu, Brain, Search, Eye, Radar,
  Copy, Moon, Sun
} from "lucide-react";

import { hero, images, vaultCategories, securityStack, smartFeatures, faqs, nav } from "./mock";
import { AuthPanel } from "./components/AuthPanel";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Icons = { Shield, KeySquare, Fingerprint, CreditCard, ClipboardCheck, Wifi, Wallet, Lock, Globe, Activity, Notebook, AlertTriangle, Cpu, Brain, Search, Eye, Radar };

function Header({ onToggleTheme, isLight }) {
  const [me, setMe] = useState(() => {
    try { return JSON.parse(localStorage.getItem('qp_user')||'null'); } catch { return null; }
  });
  useEffect(() => {
    const onStorage = () => {
      try { setMe(JSON.parse(localStorage.getItem('qp_user')||'null')); } catch { setMe(null); }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <header className="dark-header">
      <div className="flex items-center gap-3">
        <img className="dark-logo" src="https://avatars.githubusercontent.com/in/1201222?s=60&u=2686cf91179bbafbc7a71bfbc43004cf9ae1acea&v=4" alt="QuantSafe" />
        <span className="text-xl font-semibold">QuantSafe</span>
      </div>
      <nav className="dark-nav">
        {nav.map((n) => (
          <a key={n.href} href={n.href} className="dark-nav-link">{n.label}</a>
        ))}
        {me ? (
          <div className="flex items-center gap-3 ml-4">
            <div className="text-sm text-white/80 hidden md:block">Hi, {me.username || me.name || me.email}</div>
            <div className="w-8 h-8 rounded-full bg-white/10 border border-[color:var(--border-subtle)] flex items-center justify-center text-xs">{(me.username||me.email||'U').charAt(0).toUpperCase()}</div>
          </div>
        ) : null}
        <Button className="btn-secondary" onClick={() => {
          document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' })
        }}>Join Waitlist</Button>
        <Button variant="ghost" onClick={onToggleTheme} aria-label="Toggle theme">
          {isLight ? <Moon size={18} /> : <Sun size={18} />}
        </Button>
      </nav>
    </header>
  );
}

function Hero() {
  const emailRef = useRef();
  const submit = (e) => {
    e.preventDefault();
    const email = emailRef.current?.value?.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Enter a valid email");
      return;
    }
    const list = JSON.parse(localStorage.getItem('qp_waitlist') || '[]');
    if (list.includes(email)) {
      toast("You're already on the list", { description: "We will keep you posted." });
    } else {
      localStorage.setItem('qp_waitlist', JSON.stringify([...list, email]));
      toast.success("Added to waitlist", { description: "Thanks for your interest!" });
    }
    emailRef.current.value = "";
  };

  return (
    <section className="section relative">
      <div className="hero-glow" />
      <div className="hero relative z-10">
        <div>
          <h1 className="hero-title">{hero.title}</h1>
          <p className="hero-subtitle">{hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn-primary" onClick={() => document.getElementById('security')?.scrollIntoView({ behavior: 'smooth' })}>{hero.ctaSecondary}</button>
            <button className="btn-secondary" onClick={() => document.getElementById('vault')?.scrollIntoView({ behavior: 'smooth' })}>{hero.ctaPrimary}</button>
          </div>
          <form id="waitlist" onSubmit={submit} className="mt-8 flex items-center gap-3 max-w-xl">
            <Input ref={emailRef} placeholder="Email for early access" className="h-14" />
            <Button type="submit" className="btn-primary">Notify me</Button>
          </form>
          <div className="mt-5 flex items-center gap-3 text-sm text-white/70">
            <span className="status-badge"><span className="badge-green">●</span> Secure</span>
            <span className="status-badge"><span className="badge-yellow">●</span> Warning</span>
            <span className="status-badge"><span className="badge-red">●</span> Quantum‑risk</span>
            <span className="status-badge"><span className="badge-blue">●</span> Info</span>
          </div>
        </div>
        <div className="relative">
          <Card>
            <CardContent className="p-0 overflow-hidden">
              <img src={images.quantumNodesBlue} alt="Quantum visualization" className="w-full h-[360px] object-cover" />
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function VaultCategories() {
  const [active, setActive] = useState("passwords");
  return (
    <section id="vault" className="section">
      <h2 className="section-title">Secure Vault Categories</h2>
      <p className="section-sub">Store everything encrypted: credentials, passkeys, cards, Wi‑Fi, crypto, notes, medical and more.</p>
      <div className="card-grid mt-6">
        {vaultCategories.map((cat) => {
          const Ico = Icons[cat.icon] || Shield;
          const isActive = active === cat.key;
          return (
            <div key={cat.key} className={`card cursor-pointer ${isActive ? 'ring-1 ring-[var(--brand-primary)]' : ''}`} onClick={() => setActive(cat.key)}>
              <div className="flex items-center gap-3">
                <Ico size={22} className="text-white/90" />
                <div className="font-semibold">{cat.name}</div>
              </div>
              <p className="mt-2 text-white/70 text-sm">{cat.desc}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex flex-col md:flex-row items-start gap-5">
              <img src={images.laptopSecurity} className="w-full md:w-72 h-48 object-cover rounded-md" alt="Vault preview" />
              <div>
                <div className="text-lg font-semibold">{vaultCategories.find(v => v.key === active)?.name}</div>
                <p className="text-white/70 mt-2 max-w-2xl">Zero‑knowledge client‑side encryption using Argon2, SHA‑3 and a hybrid PQC scheme. Auto‑fill, phishing detection and cross‑device sync are built‑in.
                </p>
                <div className="mt-4 flex gap-2">
                  <button className="btn-primary">Try Demo</button>
                  <button className="btn-secondary">Learn More</button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function SecurityStack() {
  return (
    <section id="security" className="section">
      <h2 className="section-title">Security & Quantum Resistance</h2>
      <p className="section-sub">Defense in depth, designed for the quantum era.</p>
      <div role="table" aria-label="Security stack" className="mt-4 rounded-md border border-[color:var(--border-subtle)] overflow-hidden">
        <div role="row" className="grid grid-cols-2 bg-white/5 text-white/80">
          <div role="columnheader" className="p-3 font-medium border-b border-[color:var(--border-subtle)]">Security Layer</div>
          <div role="columnheader" className="p-3 font-medium border-b border-[color:var(--border-subtle)]">Technology</div>
        </div>
        {securityStack.map((row, idx) => (
          <div role="row" key={idx} className="grid grid-cols-2 even:bg-white/3 hover:bg-white/10 transition-colors">
            <div role="cell" className="p-3 font-medium border-b border-[color:var(--border-subtle)]">{row.layer}</div>
            <div role="cell" className="p-3 border-b border-[color:var(--border-subtle)]">{row.tech}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeatureCards() {
  return (
    <section id="features" className="section">
      <h2 className="section-title">Smart Security Features</h2>
      <div className="card-grid mt-6">
        {smartFeatures.map((f, i) => {
          const Ico = Icons[f.icon] || Shield;
          return (
            <div key={i} className="card">
              <div className="flex items-center gap-3">
                <Ico size={22} className="text-white/90" />
                <div className="font-semibold">{f.title}</div>
              </div>
              <p className="mt-2 text-white/70 text-sm">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PasswordGenerator() {
  const [length, setLength] = useState([20]);
  const [upper, setUpper] = useState(true);
  const [nums, setNums] = useState(true);
  const [syms, setSyms] = useState(true);

  const password = useMemo(() => {
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const upperS = upper ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "";
    const numbers = nums ? "0123456789" : "";
    const symbols = syms ? "!@#$%^&*()-_=+[]{};:,.<>?" : "";
    const charset = lower + upperS + numbers + symbols;
    if (!charset) return "";
    let out = "";
    for (let i = 0; i < length[0]; i++) {
      out += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return out;
  }, [length, upper, nums, syms]);

  const copy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    toast.success("Password copied");
  };

  return (
    <section className="section">
      <h2 className="section-title">PQC‑inspired Password Generator</h2>
      <p className="section-sub">Client‑side generation. This demo is local‑only and <strong>mocked</strong> for UI.</p>
      <Card className="mt-4">
        <CardContent className="p-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <Input value={password} readOnly className="h-12" />
              <Button onClick={copy} className="btn-primary"><Copy size={18} /> Copy</Button>
            </div>
            <div className="flex items-center gap-6">
              <div className="w-64">
                <div className="text-sm mb-2">Length: {length[0]}</div>
                <Slider min={8} max={64} value={length} onValueChange={setLength} />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-sm"><Switch checked={upper} onCheckedChange={setUpper} /> Uppercase</label>
                <label className="flex items-center gap-2 text-sm"><Switch checked={nums} onCheckedChange={setNums} /> Numbers</label>
                <label className="flex items-center gap-2 text-sm"><Switch checked={syms} onCheckedChange={setSyms} /> Symbols</label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function PrivacySettings() {
  const [biometrics, setBiometrics] = useState(localStorage.getItem('qp_biometrics') === '1');
  const [qrng, setQrng] = useState(localStorage.getItem('qp_qrng') === '1');
  const [totp, setTotp] = useState(localStorage.getItem('qp_totp') === '1');

  const save = () => {
    localStorage.setItem('qp_biometrics', biometrics ? '1' : '0');
    localStorage.setItem('qp_qrng', qrng ? '1' : '0');
    localStorage.setItem('qp_totp', totp ? '1' : '0');
    toast.success('Settings saved');
  };

  return (
    <section id="settings" className="section">
      <h2 className="section-title">Privacy & Security Settings</h2>
      <p className="section-sub">Post‑registration panel preview. Values persist in your browser (mock).</p>
      <Card className="mt-4">
        <CardContent className="p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between p-4 rounded-md border border-[color:var(--border-subtle)]">
              <div>
                <div className="font-semibold">Enable Biometrics</div>
                <div className="text-white/70 text-sm">Face ID / Touch ID / Windows Hello</div>
              </div>
              <Switch checked={biometrics} onCheckedChange={setBiometrics} />
            </div>
            <div className="flex items-center justify-between p-4 rounded-md border border-[color:var(--border-subtle)]">
              <div>
                <div className="font-semibold">Use QRNG</div>
                <div className="text-white/70 text-sm">Quantum RNG for entropy</div>
              </div>
              <Switch checked={qrng} onCheckedChange={setQrng} />
            </div>
            <div className="flex items-center justify-between p-4 rounded-md border border-[color:var(--border-subtle)]">
              <div>
                <div className="font-semibold">2FA / TOTP</div>
                <div className="text-white/70 text-sm">Authenticator‑based MFA</div>
              </div>
              <Switch checked={totp} onCheckedChange={setTotp} />
            </div>
          </div>
          <div className="mt-6">
            <button onClick={save} className="btn-primary">Save Settings</button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="section">
      <h2 className="section-title">Frequently Asked Questions</h2>
      <Accordion type="single" collapsible className="w-full mt-4">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`item-${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="text-sm">© {new Date().getFullYear()} QuantSafe. All rights reserved.</div>
        <div className="flex items-center gap-4 text-sm">
          <a href="#security" className="dark-nav-link">Security</a>
          <a href="#features" className="dark-nav-link">Features</a>
          <a href="#faq" className="dark-nav-link">FAQ</a>
        </div>
      </div>
    </footer>
  );
}

function Home() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const helloWorldApi = async () => {
      try {
        const response = await axios.get(`${API}/`);
        console.log(response.data.message);
      } catch (e) {
        console.error(e, `errored out requesting / api`);
      }
    };
    helloWorldApi();
    // Sync initial 'me' on mount from localStorage
    try { const me = JSON.parse(localStorage.getItem('qp_user')||'null'); if (me) window.dispatchEvent(new Event('storage')); } catch {}
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isLight) root.classList.add('light'); else root.classList.remove('light');
  }, [isLight]);

  return (
    <div className="dark-container">
      <Header onToggleTheme={() => setIsLight(v => !v)} isLight={isLight} />
      <main className="relative z-0">
        <Hero />
        <AuthPanel />
        <SecurityStack />
        <VaultCategories />
        <FeatureCards />
        <PasswordGenerator />
        <PrivacySettings />
        <Faq />
        <section className="section">
          <Card>
            <CardContent className="p-5 flex flex-col md:flex-row gap-5 items-center justify-between">
              <div>
                <div className="text-2xl font-semibold">Ready for the quantum era?</div>
                <div className="text-white/70">Secure your credentials with future‑proof cryptography.</div>
              </div>
              <div className="flex gap-3">
                <button className="btn-primary">Start Free</button>
                <button className="btn-secondary">Contact Sales</button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
      <Footer />
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </div>
  );
}

function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
