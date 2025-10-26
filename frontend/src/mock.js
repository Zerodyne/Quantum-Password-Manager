// Mock data for Quantum-Pass landing (front-end only)
// NOTE: This is MOCK data for UI only. Replace with backend integration later.

export const hero = {
  title: "Quantum-Pass",
  subtitle:
    "Post-quantum password and identity security that protects today — and the quantum future.",
  ctaPrimary: "Get Early Access",
  ctaSecondary: "View Security",
};

export const images = {
  quantumCyber: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5",
  hackerGreen: "https://images.unsplash.com/photo-1585900464046-f713a61424dd",
  laptopSecurity: "https://images.unsplash.com/photo-1548092372-0d1bd40894a3",
  quantumSmoke: "https://images.unsplash.com/photo-1642796418561-88ab301fcdf9",
  quantumCircuitsGreen: "https://images.unsplash.com/photo-1643409469689-465a03873d69",
  quantumNodesBlue: "https://images.unsplash.com/photo-1647221598479-cbd168d7e8a9",
  darkWebMonitoring: "https://images.pexels.com/photos/6091649/pexels-photo-6091649.jpeg",
};

export const vaultCategories = [
  { key: "passwords", name: "Passwords", desc: "Encrypted account credentials.", icon: "KeySquare" },
  { key: "passkeys", name: "Passkeys", desc: "FIDO2/WebAuthn support.", icon: "Fingerprint" },
  { key: "cards", name: "Credit Cards", desc: "Card numbers, CVV, billing.", icon: "CreditCard" },
  { key: "contacts", name: "Contacts", desc: "Names, phones, addresses.", icon: "ClipboardCheck" },
  { key: "wifi", name: "Wi‑Fi", desc: "Network name & pass.", icon: "Wifi" },
  { key: "crypto", name: "Crypto Wallets", desc: "Seeds & private keys.", icon: "Wallet" },
  { key: "associations", name: "Username/Email", desc: "Identity associations.", icon: "Lock" },
  { key: "urls", name: "URLs", desc: "Autofill + anti‑phishing.", icon: "Globe" },
  { key: "medical", name: "Medical/Emergency", desc: "Critical info access.", icon: "Activity" },
  { key: "notes", name: "Secure Notes", desc: "Zero‑knowledge notes.", icon: "Notebook" },
  { key: "mfa", name: "MFA Recovery", desc: "Emergency 2FA codes.", icon: "Shield" },
];

export const securityStack = [
  { layer: "PQ Key Exchange", tech: "Kyber‑512" },
  { layer: "PQ Digital Signatures", tech: "Dilithium‑2" },
  { layer: "Key Derivation", tech: "Argon2" },
  { layer: "Hashing", tech: "SHA‑3" },
  { layer: "Randomness", tech: "QRNG (Quantum RNG)" },
  { layer: "Encryption", tech: "Client‑side AES Hybrid PQC" },
  { layer: "Architecture", tech: "Zero‑Knowledge, no master key exposure" },
];

export const smartFeatures = [
  { title: "Password Health", desc: "Strong/Moderate/Compromised meter.", icon: "Shield" },
  { title: "Quantum‑Safe Alerts", desc: "Breach & quantum‑risk signals.", icon: "AlertTriangle" },
  { title: "Pwned Checks", desc: "HIBP with SHA‑3 + k‑anonymity.", icon: "Search" },
  { title: "PQC Generator", desc: "Entropy‑rich generator with copy.", icon: "Cpu" },
  { title: "AI Suggestions", desc: "Assist on weak passwords.", icon: "Brain" },
  { title: "Dark Web Monitoring", desc: "Roadmap capability.", icon: "Eye" },
  { title: "Threat Intel Feed", desc: "Signals from multiple sources.", icon: "Radar" },
];

export const faqs = [
  {
    q: "How is Quantum‑Pass post‑quantum secure?",
    a: "We use Kyber‑512 for key exchange and Dilithium‑2 signatures, combined with client‑side AES, Argon2 KDF, SHA‑3 hashing, and QRNG entropy."
  },
  {
    q: "Do you store my master key?",
    a: "No. Zero‑knowledge design means we never see or store your master key. Decryption happens on your device."
  },
  {
    q: "Do you support passkeys and biometrics?",
    a: "Yes. We support FIDO2/WebAuthn passkeys and offer biometrics like Face ID, Touch ID, and Windows Hello."
  },
  {
    q: "What about businesses and compliance?",
    a: "Team vaults, role‑based access, SOC2 readiness, audit logs, and secure sharing are part of our roadmap."
  }
];

export const nav = [
  { href: "#security", label: "Security" },
  { href: "#vault", label: "Vault" },
  { href: "#features", label: "Features" },
  { href: "#settings", label: "Settings" },
  { href: "#faq", label: "FAQ" },
];
