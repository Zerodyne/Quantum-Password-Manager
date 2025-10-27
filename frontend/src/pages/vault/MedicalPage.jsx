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

export default function MedicalPage() {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ provider: "", patientId: "", insuranceNumber: "", allergies: "", medications: "", notes: "" });

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Medical/Emergency</h1>
            <p className="text-white/70 text-sm mt-1">Healthcare and insurance information</p>
          </div>
          <Button onClick={() => setIsOpen(true)} className="btn-primary">
            <Plus size={18} className="mr-2" />
            Add Record
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Patient ID</TableHead>
                  <TableHead>Insurance</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-white/50 py-8">
                      No medical records saved yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{item.provider}</TableCell>
                      <TableCell>{item.patientId}</TableCell>
                      <TableCell>••••••••</TableCell>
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
            <SheetHeader><SheetTitle>Add Medical Record</SheetTitle></SheetHeader>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium">Healthcare Provider *</label><Input value={form.provider} onChange={(e) => setForm({...form, provider: e.target.value})} placeholder="Hospital or clinic name" /></div>
              <div><label className="text-sm font-medium">Patient ID</label><Input value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} placeholder="Patient ID number" /></div>
              <div><label className="text-sm font-medium">Insurance Number</label><Input type="password" value={form.insuranceNumber} onChange={(e) => setForm({...form, insuranceNumber: e.target.value})} placeholder="Insurance number" /></div>
              <div><label className="text-sm font-medium">Allergies</label><Textarea value={form.allergies} onChange={(e) => setForm({...form, allergies: e.target.value})} placeholder="List any allergies" /></div>
              <div><label className="text-sm font-medium">Medications</label><Textarea value={form.medications} onChange={(e) => setForm({...form, medications: e.target.value})} placeholder="Current medications" /></div>
              <div><label className="text-sm font-medium">Notes</label><Textarea value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Additional notes" /></div>
              <Button onClick={() => { toast.success("Record saved"); setIsOpen(false); }} className="btn-primary w-full">Save Record</Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}