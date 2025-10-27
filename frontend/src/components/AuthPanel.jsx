import React, { useMemo, useRef, useState } from "react";
import axios from "axios";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import { Progress } from "../components/ui/progress";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const AuthPanel = () => {
  const [tab, setTab] = useState("signin");
  const [loading, setLoading] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [qrng, setQrng] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);

  // Sign up refs
  const suEmailRef = useRef();
  const suUserRef = useRef();
  const suPassRef = useRef();

  // Sign in refs
  const siUserRef = useRef();
  const siPassRef = useRef();

  const passwordStrength = useMemo(() => {
    const pwd = suPassRef.current?.value || "";
    let score = 0;
    if (pwd.length >= 12) score += 30; else if (pwd.length >= 8) score += 15;
    if (/[A-Z]/.test(pwd)) score += 20;
    if (/[0-9]/.test(pwd)) score += 20;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 30;
    return Math.min(score, 100);
  }, [suPassRef.current?.value]);

  const handleSocial = (provider) => {
    toast.info(`${provider} sign-in coming soon`);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const email = suEmailRef.current?.value?.trim();
    const username = suUserRef.current?.value?.trim();
    const password = suPassRef.current?.value || "";
    if (!email || !username || !password) {
      toast.error("Fill all fields");
      return;
    }
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/auth/register`, {
        email, username, password, biometrics_enabled: biometrics, qrng_enabled: qrng,
      });
      localStorage.setItem("qp_user_id", data.id);
      try { const { data: me } = await axios.get(`${API}/auth/user/${data.id}`); localStorage.setItem('qp_user', JSON.stringify(me)); window.dispatchEvent(new Event('qp-user-changed')); } catch(_){}
      toast.success("Account created", { description: "User stored securely (demo)." });
      setTab("signin");
    } catch (e) {
      console.error(e);
      toast.error(e?.response?.data?.detail || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSignin = async (e) => {
    e.preventDefault();
    const user = siUserRef.current?.value?.trim();
    const password = siPassRef.current?.value || "";
    if (!user || !password) { toast.error("Enter credentials"); return; }
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/auth/login`, { user, password });
      localStorage.setItem("qp_user_id", data.id);
      toast.success("Signed in", { description: "Session stored locally (demo)." });
      try { const { data: me } = await axios.get(`${API}/auth/user/${data.id}`); localStorage.setItem('qp_user', JSON.stringify(me)); window.dispatchEvent(new Event('qp-user-changed')); } catch(_){}
    } catch (e) {
      console.error(e);
      toast.error(e?.response?.data?.detail || "Login failed");
    } finally { setLoading(false); }
  };

  const genRecoveryCodes = async () => {
    const userId = localStorage.getItem("qp_user_id");
    if (!userId) { toast.error("Sign in first"); return; }
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/auth/recovery-codes/generate`, { user_id: userId });
      setCodes(data.codes || []);
      toast.success("Recovery codes generated");
    } catch (e) {
      console.error(e);
      toast.error(e?.response?.data?.detail || "Failed to generate codes");
    } finally { setLoading(false); }
  };

  const copyCodes = async () => {
    if (!codes.length) return;
    await navigator.clipboard.writeText(codes.join("\n"));
    toast.success("Codes copied");
  };

  const saveSettings = async () => {
    const userId = localStorage.getItem("qp_user_id");
    if (!userId) { toast.error("Sign in first"); return; }
    try {
      await axios.post(`${API}/auth/settings`, { user_id: userId, biometrics_enabled: biometrics, qrng_enabled: qrng });
      toast.success("Settings updated");
    } catch (e) {
      console.error(e);
      toast.error("Failed to save settings");
    }
  };

  return (
    <section id="auth" className="section">
      <h2 className="section-title">Sign in / Sign up</h2>
      <p className="section-sub">Instant login with Google, Microsoft, Apple, or classic username/password. Biometrics and PQC recovery codes supported. (UI is mocked; backend endpoints are basic demo.)</p>
      <Card className="mt-4">
        <CardContent className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <Tabs value={tab} onValueChange={setTab} className="w-full">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="signin">Sign in</TabsTrigger>
                <TabsTrigger value="signup">Sign up</TabsTrigger>
              </TabsList>
              <TabsContent value="signin" className="mt-4">
                <div className="flex gap-3 flex-wrap">
                  <Button className="btn-secondary" onClick={() => handleSocial("Google")}>Continue with Google</Button>
                  <Button className="btn-secondary" onClick={() => handleSocial("Microsoft")}>Microsoft</Button>
                  <Button className="btn-secondary" onClick={() => handleSocial("Apple")}>Apple</Button>
                </div>
                <form onSubmit={handleSignin} className="mt-4 flex flex-col gap-3">
                  <Input ref={siUserRef} placeholder="Email or username" className="h-12" />
                  <div className="relative">
                    <Input 
                      ref={siPassRef} 
                      type={showSignInPassword ? "text" : "password"} 
                      placeholder="Password" 
                      className="h-12 pr-10" 
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 p-0"
                      onClick={() => setShowSignInPassword(!showSignInPassword)}
                    >
                      {showSignInPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </Button>
                  </div>
                  <div className="flex gap-3">
                    <Button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</Button>
                  </div>
                </form>
              </TabsContent>
              <TabsContent value="signup" className="mt-4">
                <div className="flex gap-3 flex-wrap">
                  <Button className="btn-secondary" onClick={() => handleSocial("Google")}>Continue with Google</Button>
                  <Button className="btn-secondary" onClick={() => handleSocial("Microsoft")}>Microsoft</Button>
                  <Button className="btn-secondary" onClick={() => handleSocial("Apple")}>Apple</Button>
                </div>
                <form onSubmit={handleSignup} className="mt-4 flex flex-col gap-3">
                  <Input ref={suEmailRef} type="email" placeholder="Email" className="h-12" />
                  <Input ref={suUserRef} placeholder="Username" className="h-12" />
                  <Input ref={suPassRef} type="password" placeholder="Password" className="h-12" />
                  <div className="text-sm text-white/70">Strength</div>
                  <Progress value={passwordStrength} />
                  <div className="flex items-center gap-6 mt-2">
                    <div className="flex items-center gap-2 text-sm relative z-20">
                      <Switch checked={biometrics} onCheckedChange={setBiometrics} className="pointer-events-auto" />
                      <button type="button" onClick={() => setBiometrics(v=>!v)} className="text-left hover:underline underline-offset-2 focus:outline-none">Enable Biometrics</button>
                    </div>
                    <div className="flex items-center gap-2 text-sm relative z-20">
                      <Switch checked={qrng} onCheckedChange={setQrng} className="pointer-events-auto" />
                      <button type="button" onClick={() => setQrng(v=>!v)} className="text-left hover:underline underline-offset-2 focus:outline-none">Use QRNG</button>
                    </div>
                  </div>
                  <div className="flex gap-3 mt-2">
                    <Button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</Button>
                    <Button type="button" className="btn-secondary" onClick={() => setTab("signin")}>I already have an account</Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </div>
          <div>
            <div className="text-lg font-semibold">PQC‑secured Recovery Codes</div>
            <p className="text-white/70 text-sm mt-1">Generate one‑time recovery codes for account access when MFA is unavailable. For demo, codes are generated server‑side and shown once. Save them securely.</p>
            <div className="mt-4 flex gap-3">
              <Button className="btn-secondary" onClick={genRecoveryCodes} disabled={loading}>{loading ? 'Generating...' : 'Generate Codes'}</Button>
              <Button className="btn-primary" onClick={copyCodes} disabled={!codes.length}>Copy All</Button>
              <Button className="btn-secondary" onClick={saveSettings}>Save Settings</Button>
            </div>
            {!!codes.length && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 gap-2 mt-4">
                {codes.map((c, i) => (
                  <div key={i} className="px-3 py-2 rounded-md border border-[color:var(--border-subtle)] bg-white/5 select-all">{c}</div>
                ))}
              </div>
            )}
            <div className="mt-8">
              <img src="https://images.unsplash.com/photo-1642796418561-88ab301fcdf9" alt="Quantum circuits" className="w-full h-48 object-cover rounded-md" />
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};
