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

export default function UsernamesPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ service: "", username: "", email: "", notes: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Username/Email</h1>
            <p className="text-white/70 text-sm mt-1">Identity associations</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add Identity
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-white/50 py-8">
                      No identity associations saved yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{item.service}</TableCell>
                      <TableCell>{item.username}</TableCell>
                      <TableCell>{item.email}</TableCell>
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
            <SheetHeader><SheetTitle>Add Identity</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Service *</label><Input value={form.service} onChange={(e) => setForm({...form, service: e.target.value})} placeholder="e.g., Twitter, Reddit" /></div>
              <div><label className="text-sm font-medium">Username</label><Input value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} placeholder="username" /></div>
              <div><label className="text-sm font-medium">Email</label><Input value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="email@example.com" /></div>
              <div><label className="text-sm font-medium">Notes</label><Textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Additional notes" /></div>
              <Button onClick={() => { toast.success("Identity saved"); setIsOpen(false); }} className="btn-primary w-full">Save Identity</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}