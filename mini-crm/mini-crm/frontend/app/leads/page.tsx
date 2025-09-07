'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw } from 'lucide-react';

const statusColors: Record<string, string> = {
  'New': 'bg-blue-100 text-blue-700',
  'In Progress': 'bg-yellow-100 text-yellow-700',
  'Closed Won': 'bg-green-100 text-green-700',
  'Closed Lost': 'bg-red-100 text-red-700',
};

export default function LeadsPage() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const query = `/leads?page=${page}&q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`;
  const { data, mutate, isLoading } = useSWR(query, (p) => api(p));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Leads</h1>

      {/* Filters */}
      <Card className="rounded-2xl shadow-sm">
        <CardContent className="flex flex-wrap gap-3 p-4">
          <Input
            className="w-64"
            placeholder="Search..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className="border rounded-md px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            <option>New</option>
            <option>In Progress</option>
            <option>Closed Won</option>
            <option>Closed Lost</option>
          </select>
          <Button
            variant="outline"
            onClick={() => mutate()}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </CardContent>
      </Card>

      {/* Leads Table */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader>
          <CardTitle>Lead List</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading leads...
            </div>
          ) : (data?.items?.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Agent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((l: any) => (
                  <TableRow key={l._id}>
                    <TableCell className="font-medium">{l.name}</TableCell>
                    <TableCell>{l.email}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[l.status] || ''}>{l.status}</Badge>
                    </TableCell>
                    <TableCell>{l.assignedAgent?.name || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="py-12 text-center text-gray-500">No leads found</div>
          ))}
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </Button>
        <span className="text-sm text-gray-600">
          Page <strong>{data?.page || page}</strong> of <strong>{data?.pages || 1}</strong>
        </span>
        <Button
          variant="outline"
          disabled={(data?.page || 1) >= (data?.pages || 1)}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
