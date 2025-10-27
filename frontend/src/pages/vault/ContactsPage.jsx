import React, { useState } from "react";
import { DashboardLayout } from "../../components/DashboardLayout";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Card, CardContent } from "../../components/ui/card";
import { Plus, Edit3, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ContactsPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", notes: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Contacts</h1>
            <p className="text-white/70 text-sm mt-1">Store contact information securely</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add Contact
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-white/50 py-8">
                      No contacts saved yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.email}</TableCell>
                      <TableCell>{item.phone}</TableCell>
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
            <SheetHeader><SheetTitle>Add Contact</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Name *</label><Input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="John Doe" /></div>
              <div><label className="text-sm font-medium">Email</label><Input value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="john@example.com" /></div>
              <div><label className="text-sm font-medium">Phone</label><Input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} placeholder="+1 555 0100" /></div>
              <div><label className="text-sm font-medium">Address</label><Textarea value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} placeholder="123 Main St" /></div>
              <div><label className="text-sm font-medium">Notes</label><Textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Additional notes" /></div>
              <Button onClick={() => { toast.success("Contact saved"); setIsOpen(false); }} className="btn-primary w-full">Save Contact</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}