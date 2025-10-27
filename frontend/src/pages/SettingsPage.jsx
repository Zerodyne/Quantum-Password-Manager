import React, { useState } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Switch } from "../components/ui/switch";
import { Button } from "../components/ui/button";
import { PageHeader, useTheme } from "../components/PageHeader";
import { toast, Toaster } from "sonner";

export default function SettingsPage() {
  const { isLight, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    twoFactor: false,
    biometrics: false,
    qrng: false,
    darkWebMonitoring: true,
    autoLock: true,
    clipboardClear: true,
  });

  const handleSave = () => {
    localStorage.setItem("qp_settings", JSON.stringify(settings));
    toast.success("Settings saved successfully");
  };

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <>
      <PageHeader onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container">
        <div className="section" id="settings">
          <div className="text-3xl font-semibold mb-6">Privacy & Security Settings</div>
          
          <Card className="mb-6">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Two-Factor Authentication</div>
                  <div className="text-sm text-white/70">Add an extra layer of security</div>
                </div>
                <Switch checked={settings.twoFactor} onCheckedChange={() => toggleSetting("twoFactor")} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Biometric Login</div>
                  <div className="text-sm text-white/70">Use fingerprint or face recognition</div>
                </div>
                <Switch checked={settings.biometrics} onCheckedChange={() => toggleSetting("biometrics")} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Quantum RNG</div>
                  <div className="text-sm text-white/70">Generate passwords with quantum entropy</div>
                </div>
                <Switch checked={settings.qrng} onCheckedChange={() => toggleSetting("qrng")} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Dark Web Monitoring</div>
                  <div className="text-sm text-white/70">Monitor for leaked credentials</div>
                </div>
                <Switch checked={settings.darkWebMonitoring} onCheckedChange={() => toggleSetting("darkWebMonitoring")} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Auto-Lock</div>
                  <div className="text-sm text-white/70">Lock vault after inactivity</div>
                </div>
                <Switch checked={settings.autoLock} onCheckedChange={() => toggleSetting("autoLock")} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Clear Clipboard</div>
                  <div className="text-sm text-white/70">Auto-clear copied passwords after 30s</div>
                </div>
                <Switch checked={settings.clipboardClear} onCheckedChange={() => toggleSetting("clipboardClear")} />
              </div>

              <Button onClick={handleSave} className="btn-primary w-full">
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </>
  );
}