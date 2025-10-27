import React, { useState } from "react";
import { DashboardLayout } from "../../components/DashboardLayout";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Card, CardContent } from "../../components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../../components/ui/collapsible";
import { Plus, Edit3, Trash2, ChevronDown, CreditCard } from "lucide-react";
import { toast } from "sonner";

export default function CreditCardsPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ cardholder: "", number: "", expiry: "", cvv: "", notes: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Credit Cards</h1>
            <p className="text-white/70 text-sm mt-1">Securely store payment cards</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add Card
          </Button>
        </div>

        <div className="space-y-3">
          {items.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-white/50">No credit cards saved yet. Click "Add Card" to get started.</CardContent></Card>
          ) : (
            items.map((item, i) => (
              <Collapsible key={i}>
                <Card>
                  <CollapsibleTrigger className="w-full">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CreditCard size={24} className="text-blue-500" />
                        <div className="text-left">
                          <div className="font-medium">{item.cardholder}</div>
                          <div className="text-sm text-white/60">•••• •••• •••• {item.number.slice(-4)}</div>
                        </div>
                      </div>
                      <ChevronDown size={20} />
                    </CardContent>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="px-4 pb-4 pt-0 space-y-2 text-sm">
                      <div><span className="text-white/60">Number:</span> {item.number}</div>
                      <div><span className="text-white/60">Expiry:</span> {item.expiry}</div>
                      <div><span className="text-white/60">CVV:</span> {item.cvv}</div>
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" variant="outline"><Edit3 size={14} className="mr-1" />Edit</Button>
                        <Button size="sm" variant="outline"><Trash2 size={14} className="mr-1" />Delete</Button>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))
          )}
        </div>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetContent>
            <SheetHeader><SheetTitle>Add Credit Card</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Cardholder Name *</label><Input value={form.cardholder} onChange={(e) => setForm({...form, cardholder: e.target.value})} placeholder="John Doe" /></div>
              <div><label className="text-sm font-medium">Card Number *</label><Input value={form.number} onChange={(e) => setForm({...form, number: e.target.value})} placeholder="1234 5678 9012 3456" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium">Expiry *</label><Input value={form.expiry} onChange={(e) => setForm({...form, expiry: e.target.value})} placeholder="MM/YY" /></div>
                <div><label className="text-sm font-medium">CVV *</label><Input value={form.cvv} onChange={(e) => setForm({...form, cvv: e.target.value})} placeholder="123" type="password" /></div>
              </div>
              <div><label className="text-sm font-medium">Notes</label><Input value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Personal card" /></div>
              <Button onClick={() => { toast.success("Card saved"); setIsOpen(false); }} className="btn-primary w-full">Save Card</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}