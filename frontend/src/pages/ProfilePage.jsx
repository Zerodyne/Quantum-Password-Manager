import React, { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Switch } from "../components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { toast } from "sonner";
import axios from "axios";
import { initSubscription, saveSubscription, getSubscription, getInvoices, addInvoice, PLANS, simulateUpcomingInvoice } from "../storage/subscriptionMock";
import { useAuth } from "../contexts/AuthContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Section = ({ title, children }) => (
  <Card className="mb-6"><CardContent className="p-5"><div className="text-lg font-semibold mb-2">{title}</div>{children}</CardContent></Card>
);

export default function ProfilePage() {
  const [me, setMe] = useState(() => { try { return JSON.parse(localStorage.getItem('qp_user')||'null'); } catch { return null; } });
  const [sub, setSub] = useState(initSubscription());
  const [invoices, setInvoices] = useState(getInvoices());
  const [promo, setPromo] = useState("");
  const [billingEmail, setBillingEmail] = useState(me?.email || "");
  const [seats, setSeats] = useState(sub.seats || 1);
  const currentPlan = PLANS.find(p => p.id === sub.planId) || PLANS[0];
  const upcoming = simulateUpcomingInvoice(sub.planId, seats);

  useEffect(() => { setMe(() => { try { return JSON.parse(localStorage.getItem('qp_user')||'null'); } catch { return null; } }); }, []);

  const changePlan = async (planId) => {
    const plan = PLANS.find(p=>p.id===planId);
    if (!plan) return;
    setSub(saveSubscription({ planId, seats: plan.perSeat ? Math.max(1, seats) : 1, status: "active" }));
    addInvoice({ amount: upcoming.amount*100, currency: 'usd', status: 'paid' });
    setInvoices(getInvoices());
    toast.success(`Plan changed to ${plan.name}`);
  };

  const startCheckout = async () => {
    // Placeholder for Stripe Checkout; call backend when available
    try {
      await axios.post(`${API}/billing/checkout-session`, { plan_id: sub.planId, seats, promo_code: promo, billing_email: billingEmail }, { withCredentials: true });
      toast.info("Redirecting to checkout (mock)");
    } catch (e) {
      toast("Checkout not configured yet. Will activate once Stripe keys are provided.");
    }
  };

  const openPortal = async () => {
    try {
      await axios.post(`${API}/billing/customer-portal`, {}, { withCredentials: true });
      toast.info("Opening customer portal (mock)");
    } catch (e) {
      toast("Customer portal not configured yet.");
    }
  };

  const cancelSub = () => {
    setSub(saveSubscription({ status: "canceled" }));
    toast("Subscription canceled. Access continues until end of term (mock)");
  };

  const resumeSub = () => {
    setSub(saveSubscription({ status: "active" }));
    toast.success("Subscription resumed (mock)");
  };

  const signOut = () => {
    localStorage.removeItem('qp_user');
    localStorage.removeItem('qp_user_id');
    toast.success('Signed out');
    setTimeout(()=>window.location.href='/',800);
  };

  return (
    <div className="dark-container">
      <div className="section">
        <div className="text-3xl font-semibold mb-4">Profile</div>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-12 gap-2 mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="recovery">Recovery</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="sharing">Sharing</TabsTrigger>
            <TabsTrigger value="integrations">Integrations</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
            <TabsTrigger value="help">Help</TabsTrigger>
            <TabsTrigger value="signout">Sign Out</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Section title="Account overview">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-white/70">Email</div>
                  <Input value={me?.email || ''} readOnly />
                </div>
                <div>
                  <div className="text-sm text-white/70">Username</div>
                  <Input value={me?.username || ''} readOnly />
                </div>
              </div>
            </Section>
          </TabsContent>

          <TabsContent value="security">
            <Section title="Security settings">
              <div className="grid md:grid-cols-2 gap-4">
                <label className="flex items-center justify-between p-3 rounded-md border border-[color:var(--border-subtle)]">
                  <span>Require biometrics to view secrets</span>
                  <Switch defaultChecked={localStorage.getItem('qp_biometrics')==='1'} onCheckedChange={v=>localStorage.setItem('qp_biometrics', v?'1':'0')} />
                </label>
                <label className="flex items-center justify-between p-3 rounded-md border border-[color:var(--border-subtle)]">
                  <span>Enable QRNG in generator</span>
                  <Switch defaultChecked={localStorage.getItem('qp_qrng')==='1'} onCheckedChange={v=>localStorage.setItem('qp_qrng', v?'1':'0')} />
                </label>
              </div>
            </Section>
          </TabsContent>

          <TabsContent value="recovery">
            <Section title="Recovery & backups">
              <div className="text-sm text-white/70">Recovery codes are generated in the Auth panel. You can re-generate them there. Shamir/social recovery are roadmap features.</div>
            </Section>
          </TabsContent>

          <TabsContent value="devices">
            <Section title="Devices & sessions">
              <div className="text-sm text-white/70">Device linking and session listing are roadmap items. Current session is this browser.</div>
            </Section>
          </TabsContent>

          <TabsContent value="billing">
            <Section title="Subscriptions & billing">
              <div className="grid lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 space-y-4">
                  <Card><CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-white/60">Current plan</div>
                        <div className="text-xl font-semibold">{currentPlan.name}</div>
                        <div className="text-white/60 text-sm">Status: {sub.status}</div>
                      </div>
                      <div className="text-right text-sm text-white/70">
                        <div>Seats</div>
                        <Input type="number" min={1} value={seats} onChange={e=>setSeats(parseInt(e.target.value||"1",10))} className="w-24 h-10" />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {PLANS.map(p => (
                        <Button key={p.id} className="btn-secondary" onClick={()=>changePlan(p.id)}>{p.name}</Button>
                      ))}
                    </div>
                  </CardContent></Card>

                  <Card><CardContent className="p-4">
                    <div className="text-sm text-white/60">Payment method</div>
                    <div className="mt-1 text-white/80 text-sm">{sub.paymentMethod ? `${sub.paymentMethod.brand} •••• ${sub.paymentMethod.last4}` : 'No card on file (mock)'}</div>
                    <div className="mt-3 flex gap-2">
                      <Button className="btn-primary" onClick={startCheckout}>Update payment / Checkout</Button>
                      <Button className="btn-secondary" onClick={openPortal}>Open billing portal</Button>
                    </div>
                  </CardContent></Card>

                  <Card><CardContent className="p-4">
                    <div className="text-sm text-white/60">Upcoming invoice</div>
                    <div className="mt-1 text-white/80">${upcoming.amount.toFixed(2)} {upcoming.currency.toUpperCase()}</div>
                    <div className="mt-3 flex items-center gap-2">
                      <Input placeholder="Promo code" value={promo} onChange={e=>setPromo(e.target.value)} className="h-10 w-48" />
                      <Button className="btn-secondary" onClick={()=>toast.success('Promo will apply at checkout (mock)')}>Apply</Button>
                    </div>
                  </CardContent></Card>

                  <Card><CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Invoice</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {invoices.map(inv => (
                          <TableRow key={inv.id}>
                            <TableCell>{new Date(inv.date).toLocaleDateString()}</TableCell>
                            <TableCell>${(inv.amount/100).toFixed(2)} {inv.currency.toUpperCase()}</TableCell>
                            <TableCell>{inv.status}</TableCell>
                            <TableCell><a className="dark-nav-link" href={inv.url} target="_blank" rel="noreferrer">Download</a></TableCell>
                          </TableRow>
                        ))}
                        {invoices.length===0 && (
                          <TableRow><TableCell colSpan={4} className="text-white/60">No invoices yet.</TableCell></TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent></Card>

                  <div className="flex gap-2 mt-2">
                    {sub.status!=="canceled" ? (
                      <Button className="btn-secondary" onClick={cancelSub}>Cancel subscription</Button>
                    ) : (
                      <Button className="btn-primary" onClick={resumeSub}>Resume subscription</Button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <Card><CardContent className="p-4">
                    <div className="text-sm text-white/60">Company / billing details</div>
                    <Input placeholder="Legal name" className="mt-2" />
                    <Input placeholder="VAT / GST ID" className="mt-2" />
                    <Textarea placeholder="Billing address" className="mt-2" />
                    <Input placeholder="Billing email" className="mt-2" value={billingEmail} onChange={e=>setBillingEmail(e.target.value)} />
                    <Button className="btn-secondary mt-3" onClick={()=>toast.success('Saved (mock)')}>Save</Button>
                  </CardContent></Card>

                  <Card><CardContent className="p-4">
                    <div className="text-sm text-white/60">Seat management (Team)</div>
                    <div className="text-white/70 text-sm mt-1">Add/remove seats; pro-rated at next invoice (mock)</div>
                    <div className="mt-3 flex gap-2">
                      <Button className="btn-secondary" onClick={()=>setSeats(s=>Math.max(1,s-1))}>-</Button>
                      <div className="px-3 py-2 rounded-md border border-[color:var(--border-subtle)] bg-white/5">{seats} seats</div>
                      <Button className="btn-secondary" onClick={()=>setSeats(s=>s+1)}>+</Button>
                    </div>
                  </CardContent></Card>
                </div>
              </div>
            </Section>
          </TabsContent>

          <TabsContent value="privacy">
            <Section title="Privacy & data controls">
              <div className="text-sm text-white/70">Download/export will be available once server-side encryption is in place. For now, export is disabled.</div>
            </Section>
          </TabsContent>

          <TabsContent value="sharing">
            <Section title="Sharing & team settings">
              <div className="text-sm text-white/70">Team sharing is part of roadmap. Invite and role-based access will appear here.</div>
            </Section>
          </TabsContent>

          <TabsContent value="integrations">
            <Section title="Integrations & developer tools">
              <div className="text-sm text-white/70">Stripe, Webhooks, and API tokens will show here after configuration.</div>
            </Section>
          </TabsContent>

          <TabsContent value="notifications">
            <Section title="Notifications & alerts">
              <label className="flex items-center justify-between p-3 rounded-md border border-[color:var(--border-subtle)] mb-2">
                <span>Billing emails</span>
                <Switch defaultChecked />
              </label>
              <label className="flex items-center justify-between p-3 rounded-md border border-[color:var(--border-subtle)] mb-2">
                <span>Security alerts</span>
                <Switch defaultChecked />
              </label>
            </Section>
          </TabsContent>

          <TabsContent value="logs">
            <Section title="Logs, compliance & export">
              <div className="text-sm text-white/70">Audit logs and compliance exports will be available here. SOC2 readiness documentation is planned.</div>
            </Section>
          </TabsContent>

          <TabsContent value="help">
            <Section title="Help, legal & account deletion">
              <div className="text-sm text-white/70">Support, Privacy Policy, Terms, and account deletion will be accessible here. Deletion will require re-auth and data export confirmation.</div>
            </Section>
          </TabsContent>

          <TabsContent value="signout">
            <Section title="Sign Out">
              <Button className="btn-primary" onClick={signOut}>Sign out of QuantSafe</Button>
            </Section>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
