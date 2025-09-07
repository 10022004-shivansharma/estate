'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CustomersPage() {
  const [page, setPage] = useState(1);
  const query = `/customers?page=${page}`;
  const { data, isLoading } = useSWR(query, (p) => api(p));

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1 className="text-3xl font-bold tracking-tight">Customers</h1>

      <Card className="shadow-md rounded-2xl border">
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
              <span className="ml-2 text-gray-500">Loading...</span>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Owner</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data?.items || []).map((c: any) => (
                  <TableRow key={c._id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.company}</TableCell>
                    <TableCell>{c.email}</TableCell>
                    <TableCell>{c.owner?.name || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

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
    </motion.div>
  );
}
