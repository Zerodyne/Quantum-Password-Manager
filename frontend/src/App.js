import React, { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Moon, Sun } from "lucide-react";

import { hero, images } from "./mock";
import { AuthPanel } from "./components/AuthPanel";
import { PQCGeneratorHome } from "./components/PQCGeneratorHome";
import ProfilePage from "./pages/ProfilePage";
import SubscriptionPage from "./pages/SubscriptionPage";
import SettingsPage from "./pages/SettingsPage";
import PasswordsPage from "./pages/vault/PasswordsPage";
import PasskeysPage from "./pages/vault/PasskeysPage";
import CreditCardsPage from "./pages/vault/CreditCardsPage";
import ContactsPage from "./pages/vault/ContactsPage";
import WiFiPage from "./pages/vault/WiFiPage";
import CryptoWalletsPage from "./pages/vault/CryptoWalletsPage";
import UsernamesPage from "./pages/vault/UsernamesPage";
import URLsPage from "./pages/vault/URLsPage";
import MedicalPage from "./pages/vault/MedicalPage";
import SecureNotesPage from "./pages/vault/SecureNotesPage";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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
        {[{layer:'PQ Key Exchange',tech:'Kyber‑512'},{layer:'PQ Digital Signatures',tech:'Dilithium‑2'},{layer:'Key Derivation',tech:'Argon2'},{layer:'Hashing',tech:'SHA‑3'},{layer:'Randomness',tech:'QRNG (Quantum RNG)'},{layer:'Encryption',tech:'Client‑side AES Hybrid PQC'},{layer:'Architecture',tech:'Zero‑Knowledge, no master key exposure'}].map((row, idx) => (
          <div role="row" key={idx} className="grid grid-cols-2 even:bg-white/3 hover:bg-white/10 transition-colors">
            <div role="cell" className="p-3 font-medium border-b border-[color:var(--border-subtle)]">{row.layer}</div>
            <div role="cell" className="p-3 border-b border-[color:var(--border-subtle)]">{row.tech}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PasswordGenerator() {
  const [length, setLength] = useState([20]);
  const [upper, setUpper] = useState(true);
  const [nums, setNums] = useState(true);
  const [syms, setSyms] = useState(true);
  const [pwd, setPwd] = useState("");
  const [reauthOpen, setReauthOpen] = useState(false);
  const [authUser, setAuthUser] = useState("");
  const [authPass, setAuthPass] = useState("");

  const generate = () => {
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const upperS = upper ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "";
    const numbers = nums ? "0123456789" : "";
    const symbols = syms ? "!@#$%^&*()-_=+[]{};:,.<>?" : "";
    const charset = lower + upperS + numbers + symbols;
    if (!charset) return setPwd("");
    let out = "";
    for (let i = 0; i < length[0]; i++) {
      out += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    setPwd(out);
  };

  const copy = async () => { if (!pwd) return; await navigator.clipboard.writeText(pwd); toast.success("Copied to clipboard"); };
  const clearClipboard = async () => { await navigator.clipboard.writeText(""); toast("Clipboard cleared"); };

  const saveWithReauth = () => { setReauthOpen(true); };
  const confirmSave = async () => {
    try {
      const { data } = await axios.post(`${API}/auth/login`, { user: authUser, password: authPass });
      const list = JSON.parse(localStorage.getItem('qp_saved_passwords')||'[]');
      const item = { id: Date.now(), value: pwd, createdAt: Date.now(), length: pwd.length };
      localStorage.setItem('qp_saved_passwords', JSON.stringify([item, ...list].slice(0,50)));
      toast.success('Saved securely (mock)');
      setReauthOpen(false);
      setAuthUser(""); setAuthPass("");
    } catch (e) { toast.error('Re-auth failed'); }
  };

  return (
    <section className="section">
      <h2 className="section-title">PQC‑inspired Password Generator</h2>
      <p className="section-sub">Single‑focus generation with strength visualization. Save requires re‑auth (mock).</p>
      <RequireAuth>
        <Card className="mt-4">
          <CardContent className="p-5">
            <div className="flex flex-col gap-5 max-w-3xl">
              <div className="flex items-center gap-3">
                <Input value={pwd} readOnly className="h-12 mono" />
                <Button onClick={copy} className="btn-secondary"><Copy size={18} /> Copy</Button>
                <Button onClick={clearClipboard} className="btn-secondary">Clear</Button>
              </div>
              <StrengthMeter value={pwd} />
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
              <div className="mt-2 flex flex-wrap gap-3">
                <Button className="btn-primary" onClick={generate}>Generate</Button>
                <Button className="btn-secondary" onClick={saveWithReauth}>Save</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </RequireAuth>

      <Dialog open={reauthOpen} onOpenChange={setReauthOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Re-authentication required</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Email or username" value={authUser} onChange={e=>setAuthUser(e.target.value)} />
            <Input placeholder="Password" type="password" value={authPass} onChange={e=>setAuthPass(e.target.value)} />
          </div>
          <DialogFooter>
            <Button className="btn-secondary" onClick={()=>setReauthOpen(false)}>Cancel</Button>
            <Button className="btn-primary" onClick={confirmSave}>Confirm & Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Faq() {
  return (
    <section id="faq" className="section">
      <h2 className="section-title">Frequently Asked Questions</h2>
      <Accordion type="single" collapsible className="w-full mt-4">
        {[{ q: 'How is QuantSafe post‑quantum secure?', a: 'We use Kyber‑512 for key exchange and Dilithium‑2 signatures, combined with client‑side AES, Argon2 KDF, SHA‑3 hashing, and QRNG entropy.' }].map((f, i) => (
          <AccordionItem key={i} value={`item-${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

function Home() {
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
    <div>
      <Header onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container">
        <Hero />
        <AuthPanel />
        
        {/* PQC Generator - Free for all */}
        <section className="section py-16">
          <h2 className="section-title">Quantum-Safe Password Generator</h2>
          <p className="section-sub mb-8">Generate ultra-secure passwords up to 128 characters. Free for everyone.</p>
          <PQCGeneratorHome />
        </section>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </div>
  );
}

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
    try { const me = JSON.parse(localStorage.getItem('qp_user')||'null'); if (me) window.dispatchEvent(new Event('qp-user-changed')); } catch {}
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
        <section id="vault" className="section pt-0">
          <RequireAuth>
            <VaultManager />
          </RequireAuth>
        </section>
        <section id="features" className="section pt-0">
          <RequireAuth>
            <FeatureCenter />
          </RequireAuth>
        </section>
        <PasswordGenerator />
        <section id="settings"><div className="section-sub"></div></section>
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
      <footer className="footer">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="text-sm">© {new Date().getFullYear()} QuantSafe. All rights reserved.</div>
          <div className="flex items-center gap-4 text-sm">
            <a href="#security" className="dark-nav-link">Security</a>
            <a href="#features" className="dark-nav-link">Features</a>
            <a href="#faq" className="dark-nav-link">FAQ</a>
            <Link to="/profile" className="dark-nav-link">Profile</Link>
            <Link to="/subscribe" className="dark-nav-link">Pricing</Link>
          </div>
        </div>
      </footer>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vault/passwords" element={<PasswordsPage />} />
          <Route path="/vault/passkeys" element={<PasskeysPage />} />
          <Route path="/vault/cards" element={<CreditCardsPage />} />
          <Route path="/vault/contacts" element={<ContactsPage />} />
          <Route path="/vault/wifi" element={<WiFiPage />} />
          <Route path="/vault/crypto" element={<CryptoWalletsPage />} />
          <Route path="/vault/usernames" element={<UsernamesPage />} />
          <Route path="/vault/urls" element={<URLsPage />} />
          <Route path="/vault/medical" element={<MedicalPage />} />
          <Route path="/vault/notes" element={<SecureNotesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/pricing" element={<SubscriptionPage />} />
          <Route path="/subscribe" element={<SubscriptionPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
