'use client';

import { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface DashboardData {
  stats: {
    totalIncome: number;
    totalExpense: number;
    netProfit: number;
    cashFlow: number;
    incomeChange: number;
    expenseChange: number;
    profitChange: number;
  };
  chartData: { month: string; pemasukan: number; pengeluaran: number }[];
  categoryData: { name: string; value: number }[];
  budgetProgress: { department: string; budgeted: number; actual: number; percentage: number }[];
  recentTransactions: {
    id: string;
    type: string;
    date: string;
    amount: number;
    description: string;
    status: string;
    account: { name: string };
    category: { name: string } | null;
  }[];
  overdueInvoices: {
    id: string;
    number: string;
    contactName: string;
    dueDate: string;
    total: number;
  }[];
}

function KpiCard({
  title,
  value,
  change,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  change: number;
  icon: React.ElementType;
  color: string;
}) {
  const isPositive = change >= 0;
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(value)}</p>
            <div className={`flex items-center gap-1 mt-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              <span>{Math.abs(change)}% vs bulan lalu</span>
            </div>
          </div>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const statusMap: Record<string, { label: string; variant: 'success' | 'warning' | 'secondary' | 'destructive' }> = {
  CONFIRMED: { label: 'Dikonfirmasi', variant: 'success' },
  DRAFT: { label: 'Draft', variant: 'secondary' },
  CANCELLED: { label: 'Dibatalkan', variant: 'destructive' },
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!data) return <div className="text-center text-gray-500 mt-8">Gagal memuat data</div>;

  const { stats, chartData, categoryData, budgetProgress, recentTransactions, overdueInvoices } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Ringkasan keuangan bulan ini</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard title="Total Pemasukan" value={stats.totalIncome} change={stats.incomeChange} icon={TrendingUp} color="bg-green-500" />
        <KpiCard title="Total Pengeluaran" value={stats.totalExpense} change={stats.expenseChange} icon={TrendingDown} color="bg-red-500" />
        <KpiCard title="Laba Bersih" value={stats.netProfit} change={stats.profitChange} icon={DollarSign} color="bg-blue-600" />
        <KpiCard title="Saldo Bank" value={stats.cashFlow} change={0} icon={Wallet} color="bg-purple-500" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Pemasukan vs Pengeluaran (6 Bulan)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Line type="monotone" dataKey="pemasukan" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} name="Pemasukan" />
                <Line type="monotone" dataKey="pengeluaran" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Pengeluaran" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bar Chart - Category Expenses */}
        <Card>
          <CardHeader>
            <CardTitle>Top Kategori Pengeluaran</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}jt`} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={100} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="value" fill="#2563eb" name="Jumlah" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress & Recent Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Budget Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Realisasi Anggaran</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgetProgress.length === 0 ? (
              <p className="text-gray-400 text-sm">Belum ada data anggaran</p>
            ) : (
              budgetProgress.map((b) => (
                <div key={b.department}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-700">{b.department}</span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(b.actual)} / {formatCurrency(b.budgeted)}
                    </span>
                  </div>
                  <Progress
                    value={b.percentage}
                    className={b.percentage > 90 ? '[&>div]:bg-red-500' : b.percentage > 70 ? '[&>div]:bg-yellow-500' : ''}
                  />
                  <p className={`text-xs mt-0.5 ${b.percentage > 90 ? 'text-red-500' : 'text-gray-400'}`}>
                    {b.percentage}% terpakai
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              Peringatan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {overdueInvoices.length === 0 ? (
              <p className="text-gray-400 text-sm">Tidak ada peringatan aktif</p>
            ) : (
              overdueInvoices.map((inv) => (
                <div key={inv.id} className="flex items-start gap-3 p-3 bg-orange-50 rounded-md border border-orange-100">
                  <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-orange-800">Invoice Jatuh Tempo: {inv.number}</p>
                    <p className="text-xs text-orange-600">
                      {inv.contactName} - {formatCurrency(inv.total)} - Jatuh tempo: {formatDate(inv.dueDate)}
                    </p>
                  </div>
                </div>
              ))
            )}
            {budgetProgress.filter((b) => b.percentage > 90).map((b) => (
              <div key={b.department} className="flex items-start gap-3 p-3 bg-red-50 rounded-md border border-red-100">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-800">Anggaran Hampir Habis: {b.department}</p>
                  <p className="text-xs text-red-600">{b.percentage}% dari {formatCurrency(b.budgeted)} telah terpakai</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Transaksi Terbaru</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Deskripsi</TableHead>
                <TableHead>Akun</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((t) => {
                const s = statusMap[t.status] || { label: t.status, variant: 'secondary' as const };
                return (
                  <TableRow key={t.id}>
                    <TableCell className="text-sm">{formatDate(t.date)}</TableCell>
                    <TableCell className="text-sm">{t.description || '-'}</TableCell>
                    <TableCell className="text-sm">{t.account?.name}</TableCell>
                    <TableCell className="text-sm">{t.category?.name || '-'}</TableCell>
                    <TableCell className={`text-right text-sm font-medium ${t.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                      {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(t.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={s.variant}>{s.label}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
              {recentTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-gray-400">Belum ada transaksi</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
