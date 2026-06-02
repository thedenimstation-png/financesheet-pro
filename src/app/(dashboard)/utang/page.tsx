'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

interface Bill {
  id: string;
  number: string;
  vendorName: string;
  issueDate: string;
  dueDate: string;
  total: number;
  status: string;
}

const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'secondary' | 'destructive' | 'info' }> = {
  DRAFT: { label: 'Draft', variant: 'secondary' },
  RECEIVED: { label: 'Diterima', variant: 'info' },
  PAID: { label: 'Lunas', variant: 'success' },
  OVERDUE: { label: 'Jatuh Tempo', variant: 'destructive' },
};

export default function UtangPage() {
  const { toast } = useToast();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editItem, setEditItem] = useState<Bill | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ number: '', vendorName: '', issueDate: '', dueDate: '', total: '', status: 'DRAFT' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bills');
      setBills(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setEditItem(null);
    const today = new Date().toISOString().split('T')[0];
    setForm({ number: `BILL-${Date.now()}`, vendorName: '', issueDate: today, dueDate: '', total: '', status: 'DRAFT' });
    setShowDialog(true);
  };

  const openEdit = (b: Bill) => {
    setEditItem(b);
    setForm({ number: b.number, vendorName: b.vendorName, issueDate: b.issueDate.split('T')[0], dueDate: b.dueDate.split('T')[0], total: b.total.toString(), status: b.status });
    setShowDialog(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const url = editItem ? `/api/bills/${editItem.id}` : '/api/bills';
      const res = await fetch(url, { method: editItem ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!res.ok) throw new Error('Error');
      toast({ title: 'Tagihan disimpan' });
      setShowDialog(false);
      fetchData();
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus tagihan ini?')) return;
    await fetch(`/api/bills/${id}`, { method: 'DELETE' });
    toast({ title: 'Tagihan dihapus' });
    fetchData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Utang (Tagihan)</h1>
          <p className="text-gray-500 text-sm">Kelola tagihan dan utang usaha</p>
        </div>
        <Button onClick={openAdd}><Plus className="w-4 h-4 mr-2" />Tambah Tagihan</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin w-6 h-6 text-gray-400" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>No. Tagihan</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Tanggal Terbit</TableHead>
                  <TableHead>Jatuh Tempo</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.map((b) => {
                  const s = statusMap[b.status] || { label: b.status, variant: 'secondary' as const };
                  return (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">{b.number}</TableCell>
                      <TableCell>{b.vendorName}</TableCell>
                      <TableCell>{formatDate(b.issueDate)}</TableCell>
                      <TableCell>{formatDate(b.dueDate)}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(b.total)}</TableCell>
                      <TableCell><Badge variant={s.variant as never}>{s.label}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" onClick={() => openEdit(b)}><Pencil className="w-4 h-4" /></Button>
                          <Button size="icon" variant="ghost" className="text-red-500" onClick={() => handleDelete(b.id)}><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {bills.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-center text-gray-400">Belum ada tagihan</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editItem ? 'Edit Tagihan' : 'Tambah Tagihan'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>No. Tagihan</Label>
                <Input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                    <SelectItem value="RECEIVED">Diterima</SelectItem>
                    <SelectItem value="PAID">Lunas</SelectItem>
                    <SelectItem value="OVERDUE">Jatuh Tempo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Nama Vendor</Label>
              <Input value={form.vendorName} onChange={(e) => setForm({ ...form, vendorName: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Tanggal Terbit</Label>
                <Input type="date" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Jatuh Tempo</Label>
                <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Total (Rp)</Label>
              <Input type="number" value={form.total} onChange={(e) => setForm({ ...form, total: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Batal</Button>
            <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Simpan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
