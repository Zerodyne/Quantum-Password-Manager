import React, { useState } from "react";
import { DashboardLayout } from "../../components/DashboardLayout";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Card, CardContent } from "../../components/ui/card";
import { Plus, Edit3, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export default function URLsPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ title: "", url: "", username: "", description: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">URLs</h1>
            <p className="text-white/70 text-sm mt-1">Bookmarks and credentials</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add URL
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-white/50 py-8">
                      No URLs saved yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell className="text-blue-400"><a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline">{item.url} <ExternalLink size={12} /></a></TableCell>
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
            <SheetHeader><SheetTitle>Add URL</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Title *</label><Input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g., GitHub Profile" /></div>
              <div><label className="text-sm font-medium">URL *</label><Input value={form.url} onChange={(e) => setForm({...form, url: e.target.value})} placeholder="https://example.com" /></div>
              <div><label className="text-sm font-medium">Username</label><Input value={form.username} onChange={(e) => setForm({...form, username: e.target.value})} placeholder="username" /></div>
              <div><label className="text-sm font-medium">Description</label><Textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Additional description" /></div>
              <Button onClick={() => { toast.success("URL saved"); setIsOpen(false); }} className="btn-primary w-full">Save URL</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}