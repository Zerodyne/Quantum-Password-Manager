// Local vault storage (mocked, client-side only). NO real encryption here.
// In production, all secrets must be encrypted client-side before upload.

const KEY = "qp_vault";

export function getVault() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
}

export function saveVault(vault) {
  localStorage.setItem(KEY, JSON.stringify(vault));
}

export function listItems(category) {
  const v = getVault();
  return Array.isArray(v[category]) ? v[category] : [];
}

function rid() {
  return (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).toUpperCase();
}

export function addItem(category, payload) {
  const v = getVault();
  const arr = Array.isArray(v[category]) ? v[category] : [];
  const item = { id: rid(), category, payload, createdAt: Date.now(), updatedAt: Date.now() };
  arr.unshift(item);
  v[category] = arr;
  saveVault(v);
  return item;
}

export function updateItem(category, id, patch) {
  const v = getVault();
  const arr = Array.isArray(v[category]) ? v[category] : [];
  const idx = arr.findIndex(i => i.id === id);
  if (idx >= 0) {
    arr[idx] = { ...arr[idx], payload: { ...arr[idx].payload, ...patch }, updatedAt: Date.now() };
    v[category] = arr;
    saveVault(v);
    return arr[idx];
  }
  return null;
}

export function deleteItem(category, id) {
  const v = getVault();
  const arr = Array.isArray(v[category]) ? v[category] : [];
  v[category] = arr.filter(i => i.id !== id);
  saveVault(v);
}

// Simple local scoring for passwords (mocked)
export function scorePassword(pwd = "") {
  let score = 0;
  if (!pwd) return 0;
  if (pwd.length >= 12) score += 30; else if (pwd.length >= 8) score += 15;
  if (/[A-Z]/.test(pwd)) score += 15;
  if (/[a-z]/.test(pwd)) score += 15;
  if (/[0-9]/.test(pwd)) score += 20;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 20;
  return Math.min(score, 100);
}

export function computeVaultHealth() {
  const v = getVault();
  const passwords = Array.isArray(v.passwords) ? v.passwords : [];
  const results = passwords.map(p => {
    const s = scorePassword(p.payload.password || "");
    return { id: p.id, url: p.payload.url || "", username: p.payload.username || "", score: s };
  });
  const weak = results.filter(r => r.score < 50);
  const moderate = results.filter(r => r.score >= 50 && r.score < 75);
  const strong = results.filter(r => r.score >= 75);
  return { results, weak, moderate, strong };
}
