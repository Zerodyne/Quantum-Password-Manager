import React, { useState, useEffect } from "react";
import { DashboardLayout } from "../../components/DashboardLayout";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Card, CardContent } from "../../components/ui/card";
import { Plus, Eye, EyeOff, Edit3, Trash2, Upload, Shield, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";
import { getDeviceSalt, deriveMK, encryptItemPayload, decryptItemPayload } from "../../crypto/zk";
import { createVaultItem, listVaultItems, updateVaultItem, deleteVaultItem } from "../../services/vaultApi";
import { PQCGeneratorHome } from "../../components/PQCGeneratorHome";

export default function PasswordsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    category: "Login",
    name: "",
    folder: "Default",
    username: "",
    password: "",
    url: "",
    notes: "",
    tags: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [masterPassword, setMasterPassword] = useState("");
  const [showMasterPassword, setShowMasterPassword] = useState(false);

  const userId = user?.id || localStorage.getItem("qp_user_id");

  useEffect(() => {
    if (userId) fetchItems();
  }, [userId]);

  const fetchItems = async () => {
    if (!userId) return;
    try {
      const data = await listVaultItems(userId, "password");
      setItems(data.items || []);
    } catch (error) {
      console.error("Failed to fetch passwords", error);
    }
  };

  const handleSubmit = async () => {
    if (!masterPassword) {
      toast.error("Enter your master password to encrypt");
      return;
    }

    try {
      const deviceSalt = getDeviceSalt();
      const MK = await deriveMK(masterPassword, deviceSalt);

      const payload = {
        category: form.category,
        name: form.name,
        folder: form.folder,
        username: form.username,
        password: form.password,
        url: form.url,
        notes: form.notes,
        tags: form.tags,
      };

      const encrypted = await encryptItemPayload({ type: "password", payload }, MK);

      if (editing) {
        await updateVaultItem(editing.id, { ...encrypted, user_id: userId });
        toast.success("Password updated");
      } else {
        await createVaultItem({ ...encrypted, user_id: userId, type: "password" });
        toast.success("Password saved");
      }

      setIsOpen(false);
      setEditing(null);
      setForm({ category: "Login", name: "", folder: "Default", username: "", password: "", url: "", notes: "", tags: "" });
      setMasterPassword("");
      fetchItems();
    } catch (error) {
      console.error("Save failed", error);
      toast.error("Failed to save password");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this password?")) return;
    try {
      await deleteVaultItem(id, userId);
      toast.success("Password deleted");
      fetchItems();
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  const calculateHealth = () => {
    let weak = 0, moderate = 0, strong = 0;
    // Mock calculation
    items.forEach(() => {
      const rand = Math.random();
      if (rand < 0.2) weak++;
      else if (rand < 0.5) moderate++;
      else strong++;
    });
    return { weak, moderate, strong, total: items.length };
  };

  const health = calculateHealth();

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Passwords</h1>
            <p className="text-white/70 text-sm mt-1">Manage your encrypted passwords</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="btn-secondary">
              <Upload size={18} className="mr-2" />
              Import
            </Button>
            <Button onClick={() => setIsOpen(true)} className="btn-primary">
              <Plus size={18} className="mr-2" />
              Add Password
            </Button>
          </div>
        </div>

        {/* Password Health */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield size={24} className="text-blue-500" />
                <div>
                  <h3 className="font-semibold">Password Health</h3>
                  <p className="text-sm text-white/70">Analysis of {health.total} passwords</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <XCircle size={20} className="text-red-500" />
                  <div>
                    <div className="text-2xl font-bold">{health.weak}</div>
                    <div className="text-xs text-white/60">Weak</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle size={20} className="text-orange-500" />
                  <div>
                    <div className="text-2xl font-bold">{health.moderate}</div>
                    <div className="text-xs text-white/60">Moderate</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={20} className="text-green-500" />
                  <div>
                    <div className="text-2xl font-bold">{health.strong}</div>
                    <div className="text-xs text-white/60">Strong</div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Passwords Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Folder</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-white/50 py-8">
                      No passwords saved yet. Click "Add Password" to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.type}</TableCell>
                      <TableCell className="text-white/70">••••••••</TableCell>
                      <TableCell className="text-white/70">••••••••</TableCell>
                      <TableCell className="text-white/70">Default</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                            <Eye size={16} />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                            <Edit3 size={16} />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => handleDelete(item.id)}>
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* PQC Generator */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Password Generator</h2>
          <PQCGeneratorHome />
        </div>

        {/* Add/Edit Password Sheet */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetContent className="w-[500px] sm:w-[600px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{editing ? "Edit Password" : "Add Password"}</SheetTitle>
            </SheetHeader>
            <div className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium">Category</label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Login, Bank" />
              </div>
              <div>
                <label className="text-sm font-medium">Name *</label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., Gmail Account" />
              </div>
              <div>
                <label className="text-sm font-medium">Folder</label>
                <Input value={form.folder} onChange={(e) => setForm({ ...form, folder: e.target.value })} placeholder="e.g., Personal, Work" />
              </div>
              <div>
                <label className="text-sm font-medium">Username</label>
                <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="username@example.com" />
              </div>
              <div>
                <label className="text-sm font-medium">Password *</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter password"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">URL</label>
                <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://example.com" />
              </div>
              <div>
                <label className="text-sm font-medium">Notes</label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes" />
              </div>
              <div>
                <label className="text-sm font-medium">Tags</label>
                <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="personal, important" />
              </div>

              <div className="border-t border-[color:var(--border)] pt-4">
                <label className="text-sm font-medium">Master Password *</label>
                <p className="text-xs text-white/60 mb-2">Required to encrypt this password</p>
                <div className="relative">
                  <Input
                    type={showMasterPassword ? "text" : "password"}
                    value={masterPassword}
                    onChange={(e) => setMasterPassword(e.target.value)}
                    placeholder="Enter your master password"
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                    onClick={() => setShowMasterPassword(!showMasterPassword)}
                  >
                    {showMasterPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
              </div>

              <Button onClick={handleSubmit} className="btn-primary w-full">
                {editing ? "Update Password" : "Save Password"}
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </DashboardLayout>
  );
}
