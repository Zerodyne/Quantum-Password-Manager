import React from "react";
import { Progress } from "./ui/progress";
import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";

export function PasswordStrengthMeter({ password }) {
  const calculateStrength = () => {
    let score = 0;
    if (!password) return { score: 0, label: "No password", color: "text-gray-500" };
    
    // Length check
    if (password.length >= 12) score += 30;
    else if (password.length >= 8) score += 15;
    else score += 5;
    
    // Uppercase
    if (/[A-Z]/.test(password)) score += 20;
    
    // Lowercase
    if (/[a-z]/.test(password)) score += 15;
    
    // Numbers
    if (/[0-9]/.test(password)) score += 15;
    
    // Special characters
    if (/[^A-Za-z0-9]/.test(password)) score += 20;
    
    // Determine strength level
    if (score < 40) return { score, label: "Weak", color: "text-red-500", icon: XCircle };
    if (score < 70) return { score, label: "Moderate", color: "text-orange-500", icon: AlertCircle };
    return { score: Math.min(score, 100), label: "Strong", color: "text-green-500", icon: CheckCircle2 };
  };
  
  const strength = calculateStrength();
  const Icon = strength.icon || XCircle;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-white/70">Password Strength</span>
        <div className={`flex items-center gap-1 font-semibold ${strength.color}`}>
          <Icon size={16} />
          <span>{strength.label}</span>
        </div>
      </div>
      <Progress value={strength.score} className="h-2" />
      <div className="text-xs text-white/60">
        {password && password.length < 12 && "💡 Use at least 12 characters"}
        {password && !/[A-Z]/.test(password) && " • Add uppercase letters"}
        {password && !/[0-9]/.test(password) && " • Add numbers"}
        {password && !/[^A-Za-z0-9]/.test(password) && " • Add special characters"}
      </div>
    </div>
  );
}

export async function checkPasswordBreach(password) {
  // Mock breach-check (in production, use HIBP API with k-anonymity)
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Simulate some common passwords being flagged
  const commonPasswords = ["password", "123456", "qwerty", "admin", "welcome"];
  const isBreached = commonPasswords.some(p => password.toLowerCase().includes(p));
  
  return {
    breached: isBreached,
    count: isBreached ? Math.floor(Math.random() * 10000) + 1000 : 0,
    message: isBreached 
      ? "⚠️ This password has been found in data breaches" 
      : "✅ This password has not been found in known breaches"
  };
}
