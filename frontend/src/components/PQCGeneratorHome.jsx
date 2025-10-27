import React, { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Slider } from "./ui/slider";
import { Switch } from "./ui/switch";
import { Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export function PQCGeneratorHome() {
  const [length, setLength] = useState(24);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [password, setPassword] = useState("");

  const generate = () => {
    let charset = "";
    if (includeLowercase) charset += "abcdefghijklmnopqrstuvwxyz";
    if (includeUppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (includeNumbers) charset += "0123456789";
    if (includeSymbols) charset += "!@#$%^&*()_+-=[]{}|;:,.<>?";

    if (!charset) {
      toast.error("Select at least one character type");
      return;
    }

    const values = crypto.getRandomValues(new Uint8Array(length));
    const result = Array.from(values)
      .map((x) => charset[x % charset.length])
      .join("");
    
    setPassword(result);
    toast.success("Password generated");
  };

  const copyPassword = () => {
    if (!password) {
      toast.error("Generate a password first");
      return;
    }
    navigator.clipboard.writeText(password);
    toast.success("Copied to clipboard");
  };

  const getStrength = () => {
    if (!password) return { score: 0, label: "Generate a password", color: "text-white/50" };
    if (length < 12) return { score: 30, label: "Weak", color: "text-red-500" };
    if (length < 20) return { score: 60, label: "Moderate", color: "text-orange-500" };
    return { score: 100, label: "Quantum-Safe", color: "text-green-500" };
  };

  const strength = getStrength();

  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="p-6 space-y-6">
        <div>
          <h3 className="text-2xl font-semibold mb-2">Quantum-Safe Password Generator</h3>
          <p className="text-white/70 text-sm">
            Generate cryptographically secure passwords up to 128 characters. Free for all users.
          </p>
        </div>

        {/* Generated Password Display */}
        <div className="relative">
          <Input
            value={password}
            readOnly
            placeholder="Generated password will appear here"
            className="font-mono text-lg pr-24 h-14"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={generate}
              className="h-8 w-8 p-0"
            >
              <RefreshCw size={16} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={copyPassword}
              className="h-8 w-8 p-0"
            >
              <Copy size={16} />
            </Button>
          </div>
        </div>

        {/* Strength Meter */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white/70">Strength</span>
            <span className={`font-semibold ${strength.color}`}>{strength.label}</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all ${
                strength.score < 40 ? 'bg-red-500' : 
                strength.score < 70 ? 'bg-orange-500' : 
                'bg-green-500'
              }`}
              style={{ width: `${strength.score}%` }}
            />
          </div>
        </div>

        {/* Length Slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Length: {length}</label>
            <span className="text-xs text-white/50">Max: 128</span>
          </div>
          <Slider
            value={[length]}
            onValueChange={(val) => setLength(val[0])}
            min={8}
            max={128}
            step={1}
            className="w-full"
          />
        </div>

        {/* Character Options */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center justify-between">
            <label className="text-sm">Lowercase (a-z)</label>
            <Switch checked={includeLowercase} onCheckedChange={setIncludeLowercase} />
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm">Uppercase (A-Z)</label>
            <Switch checked={includeUppercase} onCheckedChange={setIncludeUppercase} />
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm">Numbers (0-9)</label>
            <Switch checked={includeNumbers} onCheckedChange={setIncludeNumbers} />
          </div>
          <div className="flex items-center justify-between">
            <label className="text-sm">Symbols (!@#$...)</label>
            <Switch checked={includeSymbols} onCheckedChange={setIncludeSymbols} />
          </div>
        </div>

        {/* Generate Button */}
        <Button onClick={generate} className="btn-primary w-full h-12 text-base">
          Generate Quantum-Safe Password
        </Button>

        <div className="text-xs text-white/50 text-center">
          Using crypto.getRandomValues() for cryptographically secure randomness
        </div>
      </CardContent>
    </Card>
  );
}
