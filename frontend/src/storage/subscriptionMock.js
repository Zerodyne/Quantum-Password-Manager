// Mock subscription data (frontend-only). Replace with Stripe-backed data later.
const KEY = "qp_subscription";
const INV_KEY = "qp_invoices";

export const PLANS = [
  { id: "free", name: "Free", priceMonthly: 0, priceAnnual: 0, seats: 1, features: ["Basic vault"] },
  { id: "pro", name: "Pro", priceMonthly: 7, priceAnnual: 70, seats: 1, features: ["Advanced vault", "Dark web alerts (add-on)"] },
  { id: "family", name: "Family", priceMonthly: 12, priceAnnual: 120, seats: 5, features: ["Up to 5 seats", "Shared vaults"] },
  { id: "team", name: "Team", priceMonthly: 6, priceAnnual: 60, perSeat: true, features: ["Seat-based", "Admin controls"] },
  { id: "enterprise", name: "Enterprise", priceMonthly: 0, priceAnnual: 0, custom: true, features: ["SSO", "Invoicing", "Security reviews"] }
];

export function getSubscription() {
  try { return JSON.parse(localStorage.getItem(KEY) || ""); } catch { return null; }
}

export function initSubscription() {
  const sub = getSubscription();
  if (sub) return sub;
  const initial = { planId: "free", status: "active", renewalDate: null, seats: 1, addOns: [], paymentMethod: null, trialEndsAt: null, customerId: null };
  localStorage.setItem(KEY, JSON.stringify(initial));
  if (!localStorage.getItem(INV_KEY)) localStorage.setItem(INV_KEY, JSON.stringify([]));
  return initial;
}

export function saveSubscription(patch) {
  const current = initSubscription();
  const next = { ...current, ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function getInvoices() {
  try { return JSON.parse(localStorage.getItem(INV_KEY) || "[]"); } catch { return []; }
}

export function addInvoice(inv) {
  const invs = getInvoices();
  invs.unshift({ id: inv.id || `inv_${Date.now()}`, amount: inv.amount || 0, currency: inv.currency || "usd", date: inv.date || Date.now(), status: inv.status || "paid", url: inv.url || "#" });
  localStorage.setItem(INV_KEY, JSON.stringify(invs));
  return invs[0];
}

export function simulateUpcomingInvoice(planId, seats) {
  const plan = PLANS.find(p => p.id === planId);
  if (!plan) return { amount: 0, currency: "usd" };
  let amount = plan.perSeat ? (plan.priceMonthly * (seats || 1)) : plan.priceMonthly;
  return { amount, currency: "usd" };
}
