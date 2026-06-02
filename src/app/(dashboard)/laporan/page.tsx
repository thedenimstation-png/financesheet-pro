'use client';

import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatCurrency } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

export default function LaporanPage() {
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [plData, setPlData] = useState<{
    totalIncome: number; totalExpense: number; netProfit: number;
    incomeByCategory: { name: string; amount: number }[];
    expenseByCategory: { name: string; amount: number }[];
  } | null>(null);
  const [cashFlowData, setCashFlowData] = useState<{ month: string; inflow: number; outflow: number; netCashFlow: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [plRes, cfRes] = await Promise.all([
        fetch(`/api/reports/profit-loss?year=${year}`),
        fetch('/api/reports/cash-flow?months=6'),
      ]);
      setPlData(await plRes.json());
      setCashFlowData(await cfRes.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [year]);

  const years = [2024, 2025, 2026].map(String);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-gray-400" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Laporan Keuangan</h1>
          <p className="text-gray-500 text-sm">Laporan laba rugi, neraca, dan arus kas</p>
        </div>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>{years.map(y => <SelectItem key={y} value={y}>Tahun {y}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="laba-rugi">
        <TabsList>
          <TabsTrigger value="laba-rugi">Laba Rugi</TabsTrigger>
          <TabsTrigger value="arus-kas">Arus Kas</TabsTrigger>
        </TabsList>

        <TabsContent value="laba-rugi" className="space-y-6 mt-4">
          {plData && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <Card><CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-500">Total Pendapatan</p>
                  <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(plData.totalIncome)}</p>
                </CardContent></Card>
                <Card><CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-500">Total Beban</p>
                  <p className="text-2xl font-bold text-red-500 mt-1">{formatCurrency(plData.totalExpense)}</p>
                </CardContent></Card>
                <Card><CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-500">Laba Bersih</p>
                  <p className={`text-2xl font-bold mt-1 ${plData.netProfit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>{formatCurrency(plData.netProfit)}</p>
                </CardContent></Card>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <Card>
                  <CardHeader><CardTitle>Pendapatan per Kategori</CardTitle></CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader><TableRow><TableHead>Kategori</TableHead><TableHead className="text-right">Jumlah</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {plData.incomeByCategory.map((item) => (
                          <TableRow key={item.name}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell className="text-right text-green-600">{formatCurrency(item.amount)}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="font-bold">
                          <TableCell>Total Pendapatan</TableCell>
                          <TableCell className="text-right text-green-600">{formatCurrency(plData.totalIncome)}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Beban per Kategori</CardTitle></CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader><TableRow><TableHead>Kategori</TableHead><TableHead className="text-right">Jumlah</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {plData.expenseByCategory.map((item) => (
                          <TableRow key={item.name}>
                            <TableCell>{item.name}</TableCell>
                            <TableCell className="text-right text-red-500">{formatCurrency(item.amount)}</TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="font-bold">
                          <TableCell>Total Beban</TableCell>
                          <TableCell className="text-right text-red-500">{formatCurrency(plData.totalExpense)}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="arus-kas" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Arus Kas 6 Bulan Terakhir</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Legend />
                  <Line type="monotone" dataKey="inflow" stroke="#22c55e" strokeWidth={2} name="Arus Masuk" />
                  <Line type="monotone" dataKey="outflow" stroke="#ef4444" strokeWidth={2} name="Arus Keluar" />
                  <Line type="monotone" dataKey="netCashFlow" stroke="#2563eb" strokeWidth={2} strokeDasharray="5 5" name="Net Arus Kas" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
