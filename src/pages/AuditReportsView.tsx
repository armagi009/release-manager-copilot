import { AppLayout } from '@/components/layout/AppLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AuditLog, releaseService } from '@/lib/releaseService';
import { motion } from 'framer-motion';
import { Download, FileText, Filter, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { toast } from 'sonner';
const kpiData = [
  { name: 'Jan', failures: 4, mttr: 120 },
  { name: 'Feb', failures: 2, mttr: 90 },
  { name: 'Mar', failures: 3, mttr: 110 },
  { name: 'Apr', failures: 1, mttr: 60 },
  { name: 'May', failures: 0, mttr: 45 },
  { name: 'Jun', failures: 1, mttr: 75 },
];
export function AuditReportsView() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function loadLogs() {
      setIsLoading(true);
      const data = await releaseService.getAuditLogs();
      setLogs(data);
      setIsLoading(false);
    }
    loadLogs();
  }, []);
  const handleExport = async (format: 'csv' | 'json') => {
    const toastId = toast.loading(`Exporting report as ${format.toUpperCase()}...`);
    const result = await releaseService.exportReport(format);
    if (result.success) {
      toast.success(`Report exported successfully!`, { id: toastId, description: `File available at ${result.data.url}` });
    } else {
      toast.error('Failed to export report.', { id: toastId });
    }
  };
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-bold tracking-tight">Audit & Reports</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Review compliance logs and release performance KPIs.
            </p>
          </motion.div>
          <section className="mt-12 space-y-8">
            <h2 className="text-2xl font-semibold">Release KPIs</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Release Failure Rate</CardTitle>
                  <CardDescription>Past 6 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[200px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={kpiData}>
                        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip />
                        <Bar dataKey="failures" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Mean Time to Recovery (MTTR)</CardTitle>
                  <CardDescription>In minutes</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center h-[200px]">
                  <p className="text-5xl font-bold">83<span className="text-xl text-muted-foreground">min</span></p>
                  <p className="text-sm text-green-500">12% improvement from last period</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Power BI Dashboard</CardTitle>
                  <CardDescription>Live enterprise reporting</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-center h-[200px]">
                  <Button>
                    <FileText className="mr-2 h-4 w-4" /> View in Power BI
                  </Button>
                </CardContent>
              </Card>
            </div>
          </section>
          <section className="mt-12">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
              <h2 className="text-2xl font-semibold">Audit Log</h2>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search logs..." className="pl-8" />
                </div>
                <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
                <Button onClick={() => handleExport('csv')}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
              </div>
            </div>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Release ID</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={5} className="p-4"><div className="h-6 bg-muted animate-pulse rounded-md" /></TableCell>
                        </TableRow>
                      ))
                    ) : (
                      logs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell>{log.timestamp.toLocaleString()}</TableCell>
                          <TableCell className="font-medium">{log.user}</TableCell>
                          <TableCell>{log.action}</TableCell>
                          <TableCell className="font-mono">{log.releaseId}</TableCell>
                          <TableCell className="text-right">
                            <Badge variant={log.status === 'Failed' ? 'destructive' : 'secondary'}>
                              {log.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}