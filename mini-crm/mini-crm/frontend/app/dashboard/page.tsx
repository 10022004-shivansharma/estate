'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, UserPlus, ClipboardList } from 'lucide-react';
import { motion } from 'framer-motion';

function Stat({ label, value, icon: Icon }: { label: string; value: any; icon: any }) {
  return (
    <Card className="shadow-sm rounded-2xl">
      <CardContent className="flex items-center justify-between p-6">
        <div>
          <div className="text-sm text-gray-500">{label}</div>
          <div className="text-3xl font-semibold">{value}</div>
        </div>
        <Icon className="h-8 w-8 text-gray-400" />
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: leads, isLoading: loadingLeads } = useSWR('/leads?limit=1', (p) => api(p));
  const { data: customers, isLoading: loadingCustomers } = useSWR('/customers?limit=1', (p) => api(p));
  const { data: tasks, isLoading: loadingTasks } = useSWR('/tasks?status=Open&limit=1', (p) => api(p));
  const { data: activity, isLoading: loadingActivity } = useSWR('/activity', (p) => api(p));

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Stat
          label="Total Leads"
          value={loadingLeads ? '…' : leads?.total ?? '—'}
          icon={UserPlus}
        />
        <Stat
          label="Total Customers"
          value={loadingCustomers ? '…' : customers?.total ?? '—'}
          icon={Users}
        />
        <Stat
          label="My Open Tasks"
          value={loadingTasks ? '…' : tasks?.total ?? '—'}
          icon={ClipboardList}
        />
      </div>

      {/* Recent Activity */}
      <Card className="shadow-sm rounded-2xl">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingActivity ? (
            <div className="flex items-center justify-center py-6 text-gray-500">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading activity...
            </div>
          ) : (
            <ul className="space-y-3">
              {(activity || []).map((a: any) => (
                <li key={a._id} className="flex items-start gap-2 text-sm">
                  <Badge variant="secondary" className="shrink-0">
                    {a.type}
                  </Badge>
                  <div className="flex flex-col">
