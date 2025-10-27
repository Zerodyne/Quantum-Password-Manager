import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../components/ui/sheet";
import { toast } from "sonner";
import { addItem, updateItem, deleteItem, listItems } from "../storage/localVault";
import { Shield, KeySquare, CreditCard, Wifi, Wallet, StickyNote, Globe, User, Trash2, Edit3, Plus } from "lucide-react";
import { vaultCategories } from "../mock";

const Icons = { Shield, KeySquare, CreditCard, Wifi, Wallet, StickyNote, Globe, User };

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
};

function FieldInput({ field, value, onChange }) {
  if (field.type === "textarea") return <Textarea value={value} onChange={e => onChange(e.target.value)} placeholder={field.label} className="min-h-[100px]" />;
  return <Input type={field.type} value={value} onChange={e => onChange(e.target.value)} placeholder={field.label} />;
}

function ItemRow({ item, onEdit, onDelete }) {
  const summary = useMemo(() => {
    const p = item.payload || {};
    const kv = Object.entries(p).filter(([k]) => k !== "password" && k !== "seed");
    return kv.map(([k, v]) => `${k}: ${String(v).slice(0, 24)}`).slice(0, 3).join(" · ");
  }, [item]);
  return (
    <div className="flex items-center justify-between p-3 rounded-md border border-[color:var(--border-subtle)] bg-white/5 hover:bg-white/10 transition-colors">
      <div>
        <div className="font-medium">{item.payload.title || item.payload.username || item.payload.label || item.payload.ssid || item.payload.cardholder || item.payload.address || item.id}</div>
        <div className="text-xs text-white/60">{summary}</div>
      </div>
      <div className="flex items-center gap-2">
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
  const [search, setSearch] = useState("");

  useEffect(() => { setItems(listItems(active)); }, [active, open]);

  const schema = categorySchemas[active] || [{ key: "title", label: "Title", type: "text" }, { key: "content", label: "Content", type: "textarea" }];

  const filtered = useMemo(() => {
    if (!search) return items;
    return items.filter(i => JSON.stringify(i.payload).toLowerCase().includes(search.toLowerCase()));
  }, [items, search]);

  const startCreate = () => { setEditing(null); setForm({}); setOpen(true); };
  const startEdit = (it) => { setEditing(it); setForm({ ...it.payload }); setOpen(true); };

  const save = () => {
    if (editing) {
      updateItem(active, editing.id, form);
      toast.success("Item updated");
    } else {
      addItem(active, form);
      toast.success("Item added");
    }
    setOpen(false);
  };

  const remove = (it) => {
    deleteItem(active, it.id);
    setItems(listItems(active));
    toast.success("Item deleted");
  };

  return (
    <section id="vault" className="section">
      <h2 className="section-title">Secure Vault Categories</h2>
      <p className="section-sub">Store everything encrypted (mock). Click a category and manage items with the Add button.</p>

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

      <div className="mt-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex flex-col md:flex-row items-start gap-5">
              <div className="w-full">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-lg font-semibold">{vaultCategories.find(v => v.key === active)?.name}</div>
                  <div className="flex items-center gap-2">
                    <Input placeholder="Search" value={search} onChange={e=>setSearch(e.target.value)} className="h-10 w-48" />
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
                          <p className="text-xs text-white/60 mt-2">Note: This is a front-end only demo; data is saved in your browser. In production, data is encrypted client‑side before sync.</p>
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  {filtered.length === 0 && <div className="text-white/60 text-sm">No items yet. Click Add to create one.</div>}
                  {filtered.map(it => (
                    <ItemRow key={it.id} item={it} onEdit={()=>startEdit(it)} onDelete={()=>remove(it)} />
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
