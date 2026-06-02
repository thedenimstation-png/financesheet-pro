'use client';

import { useEffect, useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

interface Account {
  id: string;
  code: string;
  name: string;
  type: string;
  level: number;
  isActive: boolean;
  parentId: string | null;
}

const typeColors: Record<string, string> = {
  ASSET: 'info',
  LIABILITY: 'destructive',
  EQUITY: 'secondary',
  INCOME: 'success',
  EXPENSE: 'warning',
};

const typeLabels: Record<string, string> = {
  ASSET: 'Aset',
  LIABILITY: 'Liabilitas',
  EQUITY: 'Ekuitas',
  INCOME: 'Pendapatan',
  EXPENSE: 'Beban',
};

export default function AkunPage() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', type: 'ASSET', parentId: '', level: '1' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/accounts');
      setAccounts(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/accounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, level: parseInt(form.level) }) });
      if (!res.ok) throw new Error('Error');
      toast({ title: 'Akun ditambahkan' });
      setShowDialog(false);
      fetchData();
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Chart of Accounts</h1>
          <p className="text-gray-500 text-sm">Daftar akun perusahaan</p>
        </div>
        <Button onClick={() => { setForm({ code: '', name: '', type: 'ASSET', parentId: '', level: '1' }); setShowDialog(true); }}>
          <Plus className="w-4 h-4 mr-2" />Tambah Akun
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin w-6 h-6 text-gray-400" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kode</TableHead>
                  <TableHead>Nama Akun</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-mono font-medium">{a.code}</TableCell>
                    <TableCell style={{ paddingLeft: `${(a.level - 1) * 20 + 16}px` }}>{a.name}</TableCell>
                    <TableCell><Badge variant={typeColors[a.type] as never}>{typeLabels[a.type]}</Badge></TableCell>
                    <TableCell>{a.level}</TableCell>
                    <TableCell><Badge variant={a.isActive ? 'success' : 'secondary'}>{a.isActive ? 'Aktif' : 'Nonaktif'}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tambah Akun</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Kode Akun</Label>
                <Input placeholder="1100" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Level</Label>
                <Input type="number" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Nama Akun</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Tipe</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ASSET">Aset</SelectItem>
                  <SelectItem value="LIABILITY">Liabilitas</SelectItem>
                  <SelectItem value="EQUITY">Ekuitas</SelectItem>
                  <SelectItem value="INCOME">Pendapatan</SelectItem>
                  <SelectItem value="EXPENSE">Beban</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Akun Induk (opsional)</Label>
              <Select value={form.parentId || 'none'} onValueChange={(v) => setForm({ ...form, parentId: v === 'none' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="Tidak ada" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tidak ada</SelectItem>
                  {accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>)}
                </SelectContent>
              </Select>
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
