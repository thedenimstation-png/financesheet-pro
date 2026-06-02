'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function DepartemenPage() {
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/departments').then(r => r.json()).then(setDepartments).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Departemen</h1>
        <p className="text-gray-500 text-sm">Daftar departemen perusahaan</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin w-6 h-6 text-gray-400" /></div>
          ) : (
            <Table>
              <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Nama Departemen</TableHead></TableRow></TableHeader>
              <TableBody>
                {departments.map((d, i) => (
                  <TableRow key={d.id}><TableCell>{i + 1}</TableCell><TableCell>{d.name}</TableCell></TableRow>
                ))}
                {departments.length === 0 && (
                  <TableRow><TableCell colSpan={2} className="text-center text-gray-400">Belum ada departemen</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
