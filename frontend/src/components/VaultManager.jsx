import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../components/ui/sheet";
import { toast } from "sonner";
import { Shield, KeySquare, CreditCard, Wifi, Wallet, StickyNote, Globe, User, Trash2, Edit3, Plus, Eye, Contact, Heart, Link } from "lucide-react";
import { vaultCategories } from "../mock";
import { getDeviceSalt, deriveMK, encryptItemPayload, decryptItemPayload } from "../crypto/zk";
import { createVaultItem, listVaultItems, updateVaultItem, deleteVaultItem } from "../services/vaultApi";

const Icons = { Shield, KeySquare, CreditCard, Wifi, Wallet, StickyNote, Globe, User, Contact, Heart, Link };

const categorySchemas = {
  passwords: [
    { key: "username", label: "Username", type: "text" },
    { key: "password", label: "Password", type: "password" },
    { key: "url", label: "URL", type: "text" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  wifi: [
    { key: "ssid", label: "SSID", type: "text" },
    { key: "security_type", label: "Security Type", type: "text" },
    { key: "password", label: "Password", type: "password" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  cards: [
    { key: "cardholder", label: "Cardholder", type: "text" },
    { key: "number", label: "Card Number", type: "text" },
    { key: "expiry", label: "Expiry (MM/YY)", type: "text" },
    { key: "cvv", label: "CVV", type: "password" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  crypto: [
    { key: "label", label: "Label", type: "text" },
    { key: "address", label: "Address", type: "text" },
    { key: "seed", label: "Seed (sensitive)", type: "password" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  notes: [
    { key: "title", label: "Title", type: "text" },
    { key: "content", label: "Content", type: "textarea" },
  ],
  contacts: [
    { key: "name", label: "Full Name", type: "text" },
    { key: "email", label: "Email", type: "text" },
    { key: "phone", label: "Phone", type: "text" },
    { key: "address", label: "Address", type: "textarea" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  medical: [
    { key: "provider", label: "Healthcare Provider", type: "text" },
    { key: "patient_id", label: "Patient ID", type: "text" },
    { key: "insurance_number", label: "Insurance Number", type: "password" },
    { key: "allergies", label: "Allergies", type: "textarea" },
    { key: "medications", label: "Medications", type: "textarea" },
    { key: "notes", label: "Notes", type: "textarea" },
  ],
  urls: [
    { key: "title", label: "Title", type: "text" },
    { key: "url", label: "URL", type: "text" },
    { key: "username", label: "Username", type: "text" },
    { key: "description", label: "Description", type: "textarea" },
  ],
};

function FieldInput({ field, value, onChange }) {
  if (field.type === "textarea") return <Textarea value={value} onChange={e => onChange(e.target.value)} placeholder={field.label} className="min-h-[100px]" />;
  return <Input type={field.type} value={value} onChange={e => onChange(e.target.value)} placeholder={field.label} />;
}

function ItemRow({ item, onEdit, onDelete, onPreview }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-md border border-[color:var(--border-subtle)] bg-white/5 hover:bg-white/10 transition-colors">
      <div>
        <div className="font-medium">{item.type} • {new Date(item.updated_at).toLocaleString()}</div>
        <div className="text-xs text-white/60">Encrypted item (server stores ciphertext only)</div>
      </div>
      <div className="flex items-center gap-2">
        <Button className="btn-secondary" onClick={onPreview}><Eye size={16} /></Button>
        <Button className="btn-secondary" onClick={onEdit}><Edit3 size={16} /></Button>
        <Button className="btn-secondary" onClick={onDelete}><Trash2 size={16} /></Button>
      </div>
    </div>
  );
}

export const VaultManager = () => {
  const [active, setActive] = useState("passwords");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({});
  const [passphrase, setPassphrase] = useState("");

  const userId = localStorage.getItem('qp_user_id');
  const deviceSalt = getDeviceSalt();

  const fetchItems = async () => {
    if (!userId) return setItems([]);
    const list = await listVaultItems(userId, active);
    setItems(list);
  };
  useEffect(() => { fetchItems(); }, [active]);

  const schema = categorySchemas[active] || [{ key: "title", label: "Title", type: "text" }, { key: "content", label: "Content", type: "textarea" }];

  const startCreate = () => { setEditing(null); setForm({}); setOpen(true); };
  const startEdit = async (it) => {
    // Attempt decrypt if passphrase provided
    if (!passphrase) { toast("Enter vault passphrase to edit"); return; }
    try {
      const MK = await deriveMK(passphrase, deviceSalt);
      const plain = await decryptItemPayload(it, MK);
      setForm(plain);
      setEditing(it);
      setOpen(true);
    } catch (e) { toast.error('Decrypt failed'); }
  };

  const preview = async (it) => {
    if (!passphrase) { toast("Enter vault passphrase to preview"); return; }
    try {
      const MK = await deriveMK(passphrase, deviceSalt);
      const plain = await decryptItemPayload(it, MK);
      toast.success('Decrypted', { description: JSON.stringify(plain).slice(0,120) + '…' });
    } catch { toast.error('Decrypt failed'); }
  };

  const save = async () => {
    if (!userId) { toast.error('Sign in required'); return; }
    if (!passphrase) { toast.error('Enter vault passphrase'); return; }
    try {
      const MK = await deriveMK(passphrase, deviceSalt);
      const payload = await encryptItemPayload({ type: active, payload: form }, MK);
      if (editing) {
        await updateVaultItem(editing.id, { user_id: userId, type: active, ...payload });
        toast.success("Item updated");
      } else {
        await createVaultItem({ user_id: userId, type: active, ...payload });
        toast.success("Item added");
      }
      setOpen(false);
      setForm({});
      fetchItems();
    } catch (e) { console.error(e); toast.error('Save failed'); }
  };

  const remove = async (it) => {
    await deleteVaultItem(it.id, userId);
    toast.success("Item deleted");
    fetchItems();
  };

  return (
    <section id="vault" className="section">
      <h2 className="section-title">Secure Vault Categories</h2>
      <p className="section-sub">Store everything encrypted on server. Client-side encryption with AES‑GCM. Enter your vault passphrase to decrypt/edit.</p>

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

      <div className="mt-4 flex items-center gap-3">
        <Input placeholder="Vault passphrase" type="password" value={passphrase} onChange={e=>setPassphrase(e.target.value)} className="h-10 max-w-sm" />
        <Button className="btn-secondary" onClick={fetchItems}>Refresh</Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button className="btn-primary"><Plus size={16}/> Add</Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[480px] sm:w-[540px]">
            <SheetHeader>
              <SheetTitle>{editing ? 'Edit' : 'Add'} {vaultCategories.find(v => v.key === active)?.name}</SheetTitle>
            </SheetHeader>
            <div className="mt-4 flex flex-col gap-3">
              {schema.map(f => (
                <div key={f.key} className="flex flex-col gap-1">
                  <div className="text-sm text-white/80">{f.label}</div>
                  <FieldInput field={f} value={form[f.key] || ""} onChange={(val)=>setForm(prev=>({...prev,[f.key]:val}))} />
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <Button className="btn-primary" onClick={save}>Save</Button>
                <Button className="btn-secondary" onClick={()=>setOpen(false)}>Cancel</Button>
              </div>
              <p className="text-xs text-white/60 mt-2">Encryption keys derived with Argon2id (device salt). Server stores ciphertext only.</p>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="mt-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex flex-col gap-3">
              {items.length === 0 && <div className="text-white/60 text-sm">No items yet. Click Add to create one.</div>}
              {items.map(it => (
                <ItemRow key={it.id} item={it} onPreview={()=>preview(it)} onEdit={()=>startEdit(it)} onDelete={()=>remove(it)} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
