'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate } from '@/lib/utils';

interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  description: string;
  timestamp: string;
  user: { name: string; email: string };
}

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/audit-logs').then(r => r.json()).then(setLogs).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Audit Trail</h1>
        <p className="text-gray-500 text-sm">Riwayat aktivitas sistem</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin w-6 h-6 text-gray-400" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Entitas</TableHead>
                  <TableHead>Aksi</TableHead>
                  <TableHead>Keterangan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm">{formatDate(log.timestamp)}</TableCell>
                    <TableCell>{log.user?.name}</TableCell>
                    <TableCell><Badge variant="secondary">{log.entityType}</Badge></TableCell>
                    <TableCell>
                      <Badge variant={log.action === 'DELETE' ? 'destructive' : log.action === 'CREATE' ? 'success' : 'info'}>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">{log.description}</TableCell>
                  </TableRow>
                ))}
                {logs.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="text-center text-gray-400">Belum ada log</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
