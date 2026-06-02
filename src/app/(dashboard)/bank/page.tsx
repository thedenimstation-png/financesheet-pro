'use client';

import { useEffect, useState } from 'react';
import { Plus, Building2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';

interface BankAccount {
  id: string;
  name: string;
  bankName: string;
  accountNumber: string;
  currency: string;
  currentBalance: number;
}

export default function BankPage() {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', bankName: '', accountNumber: '', currency: 'IDR', currentBalance: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bank-accounts');
      setAccounts(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/bank-accounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!res.ok) throw new Error('Error');
      toast({ title: 'Rekening ditambahkan' });
      setShowDialog(false);
      fetchData();
    } catch { toast({ title: 'Error', variant: 'destructive' }); }
    finally { setSaving(false); }
  };

  const totalBalance = accounts.reduce((sum, a) => sum + a.currentBalance, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rekening Bank</h1>
          <p className="text-gray-500 text-sm">Kelola rekening bank perusahaan</p>
        </div>
        <Button onClick={() => { setForm({ name: '', bankName: '', accountNumber: '', currency: 'IDR', currentBalance: '' }); setShowDialog(true); }}>
          <Plus className="w-4 h-4 mr-2" />Tambah Rekening
        </Button>
      </div>

      {/* Summary Card */}
      <Card className="bg-gradient-to-r from-[#1e3a5f] to-[#2563eb] text-white border-0">
        <CardContent className="p-6">
          <p className="text-blue-200 text-sm">Total Saldo Semua Rekening</p>
          <p className="text-3xl font-bold mt-1">{formatCurrency(totalBalance)}</p>
          <p className="text-blue-200 text-sm mt-1">{accounts.length} rekening aktif</p>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="animate-spin w-6 h-6 text-gray-400" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {accounts.map((acc) => (
            <Card key={acc.id}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{acc.name}</p>
                    <p className="text-sm text-gray-500">{acc.bankName}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-400">No. Rekening</p>
                <p className="font-medium text-gray-700 mb-3">{acc.accountNumber}</p>
                <div className="border-t pt-3">
                  <p className="text-sm text-gray-400">Saldo Saat Ini</p>
                  <p className="text-xl font-bold text-gray-900">{formatCurrency(acc.currentBalance)}</p>
                  <p className="text-xs text-gray-400">{acc.currency}</p>
                </div>
              </CardContent>
            </Card>
          ))}
          {accounts.length === 0 && (
            <div className="col-span-3 text-center py-12 text-gray-400">Belum ada rekening bank</div>
          )}
        </div>
      )}

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tambah Rekening Bank</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>Nama Rekening</Label>
              <Input placeholder="Kas Utama..." value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Nama Bank</Label>
              <Input placeholder="BCA, Mandiri..." value={form.bankName} onChange={(e) => setForm({ ...form, bankName: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>No. Rekening</Label>
              <Input value={form.accountNumber} onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Saldo Awal (Rp)</Label>
              <Input type="number" value={form.currentBalance} onChange={(e) => setForm({ ...form, currentBalance: e.target.value })} />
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
