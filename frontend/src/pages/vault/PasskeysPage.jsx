import React, { useState } from "react";
import { DashboardLayout } from "../../components/DashboardLayout";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Card, CardContent } from "../../components/ui/card";
import { Plus, Edit3, Trash2, Fingerprint } from "lucide-react";
import { toast } from "sonner";

export default function PasskeysPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: "", rpId: "", username: "", notes: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Passkeys</h1>
            <p className="text-white/70 text-sm mt-1">FIDO2/WebAuthn passkeys</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add Passkey
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>RP ID</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-white/50 py-8">
                      No passkeys saved yet. Click "Add Passkey" to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.rpId}</TableCell>
                      <TableCell>{item.username}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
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
            <SheetHeader><SheetTitle>Add Passkey</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Name *</label><Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="e.g., GitHub Account" /></div>
              <div><label className="text-sm font-medium">RP ID</label><Input value={form.rpId} onChange={(e) => setForm({...form, rpId: e.target.value})} placeholder="github.com" /></div>
              <div><label className="text-sm font-medium">Username</label><Input value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} placeholder="username" /></div>
              <div><label className="text-sm font-medium">Notes</label><Input value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Additional notes" /></div>
              <Button onClick={() => { toast.success("Passkey saved"); setIsOpen(false); }} className="btn-primary w-full">Save Passkey</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}