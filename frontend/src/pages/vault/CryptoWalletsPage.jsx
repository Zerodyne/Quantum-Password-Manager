import React, { useState } from "react";
import { DashboardLayout } from "../../components/DashboardLayout";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Card, CardContent } from "../../components/ui/card";
import { Plus, Edit3, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function CryptoWalletsPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ label: "", address: "", seed: "", notes: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Crypto Wallets</h1>
            <p className="text-white/70 text-sm mt-1">Securely store wallet seeds and keys</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add Wallet
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Label</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Seed Phrase</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-white/50 py-8">
                      No crypto wallets saved yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{item.label}</TableCell>
                      <TableCell className="font-mono text-sm">{item.address}</TableCell>
                      <TableCell>••••••••••••</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Eye size={16} /></Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Edit3 size={16} /></Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Trash2 size={16} /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetContent>
            <SheetHeader><SheetTitle>Add Crypto Wallet</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Label *</label><Input value={form.label} onChange={(e) => setForm({...form, label: e.target.value})} placeholder="e.g., Bitcoin Wallet" /></div>
              <div><label className="text-sm font-medium">Address</label><Input value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} placeholder="Wallet address" className="font-mono" /></div>
              <div><label className="text-sm font-medium">Seed Phrase *</label><Textarea type="password" value={form.seed} onChange={(e) => setForm({...form, seed: e.target.value})} placeholder="12 or 24 word seed phrase" rows={3} /></div>
              <div><label className="text-sm font-medium">Notes</label><Textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Additional notes" /></div>
              <Button onClick={() => { toast.success("Wallet saved"); setIsOpen(false); }} className="btn-primary w-full">Save Wallet</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}