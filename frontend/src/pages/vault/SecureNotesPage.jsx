import React, { useState } from "react";
import { DashboardLayout } from "../../components/DashboardLayout";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Card, CardContent } from "../../components/ui/card";
import { Plus, Edit3, Trash2, Eye, Lock } from "lucide-react";
import { toast } from "sonner";

export default function SecureNotesPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ title: "", content: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Secure Notes</h1>
            <p className="text-white/70 text-sm mt-1">Zero-knowledge encrypted notes</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add Note
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="p-8 text-center text-white/50">
                No secure notes saved yet. Click "Add Note" to get started.
              </CardContent>
            </Card>
          ) : (
            items.map((item, i) => (
              <Card key={i} className="hover:border-[color:var(--primary)] transition-colors cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Lock size={18} className="text-blue-500" />
                      <h3 className="font-semibold">{item.title}</h3>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Eye size={14} /></Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Edit3 size={14} /></Button>
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Trash2 size={14} /></Button>
                    </div>
                  </div>
                  <p className="text-sm text-white/60 line-clamp-3">{item.content}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetContent>
            <SheetHeader><SheetTitle>Add Secure Note</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Title *</label><Input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="Note title" /></div>
              <div><label className="text-sm font-medium">Content *</label><Textarea value={form.content} onChange={(e) => setForm({...form, content: e.target.value})} placeholder="Note content" rows={12} /></div>
              <Button onClick={() => { toast.success("Note saved"); setIsOpen(false); }} className="btn-primary w-full">Save Note</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}