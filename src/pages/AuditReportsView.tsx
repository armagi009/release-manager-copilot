import { AppLayout } from '@/components/layout/AppLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AuditLog, releaseService } from '@/lib/releaseService';
import { motion } from 'framer-motion';
import { Download, FileText, Filter, Search, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, LineChart, Legend } from 'recharts';
import { toast } from 'sonner';
const kpiData = [
  { name: 'Jan', failures: 4, mttr: 120, automation: 30 },
  { name: 'Feb', failures: 2, mttr: 90, automation: 45 },
  { name: 'Mar', failures: 3, mttr: 110, automation: 50 },
  { name: 'Apr', failures: 1, mttr: 60, automation: 65 },
  { name: 'May', failures: 0, mttr: 45, automation: 70 },
  { name: 'Jun', failures: 1, mttr: 75, automation: 72 },
];
export function AuditReportsView() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const userRole = localStorage.getItem('userRole') || 'developer';
  useEffect(() => {
    async function loadLogs() {
      setIsLoading(true);
      const data = await releaseService.getAuditLogs();
      setLogs(data || []);
      setIsLoading(false);
    }
    if (userRole === 'admin' || userRole === 'auditor') {
      loadLogs();
    } else {
      setIsLoading(false);
    }
  }, [userRole]);
  const handleExport = async (format: 'csv' | 'json') => {
    const toastId = toast.loading(`Exporting report as ${format.toUpperCase()}...`);
    try {
      const result = await releaseService.exportReport(format);
      if (result.success) {
        toast.success(`Report exported successfully!`, { id: toastId, description: `File available at ${result.data.url}` });
      } else {
        toast.error(result.error || 'Failed to export report.', { id: toastId });
      }
    } catch (e) {
      toast.error('An unexpected error occurred during export.', { id: toastId });
    }
  };
  if (userRole !== 'admin' && userRole !== 'auditor') {
    return (
      <AppLayout container>
        <Card className="mt-6">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
            <h3 className="text-xl font-semibold">Access Denied</h3>
            <p className="text-muted-foreground">You must be an administrator or auditor to view this page.</p>
          </CardContent>
        </Card>
      </AppLayout>
    );
  }
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-bold tracking-tight">Audit & Reports</h1>
            <p className="mt-2 text-lg text-muted-foreground">Review compliance logs and release performance KPIs.</p>
          </motion.div>
          <section className="mt-12 space-y-8">
            <h2 className="text-2xl font-semibold">Release KPIs</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card><CardHeader><CardTitle>Release Failure Rate</CardTitle></CardHeader><CardContent><div className="h-[200px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={kpiData}><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="failures" fill="hsl(var(--primary))" /></BarChart></ResponsiveContainer></div></CardContent></Card>
              <Card><CardHeader><CardTitle>Automation Coverage</CardTitle></CardHeader><CardContent><div className="h-[200px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={kpiData}><XAxis dataKey="name" fontSize={12} /><YAxis unit="%" domain={[0, 100]} fontSize={12} /><Tooltip /><Line type="monotone" dataKey="automation" stroke="hsl(var(--primary))" /></LineChart></ResponsiveContainer></div></CardContent></Card>
              <Card><CardHeader><CardTitle>Power BI Dashboard</CardTitle></CardHeader><CardContent className="flex items-center justify-center h-[200px]"><Button><FileText className="mr-2 h-4 w-4" /> View in Power BI</Button></CardContent></Card>
            </div>
          </section>
          <section className="mt-12">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">Audit Log</h2>
              <div className="flex items-center gap-2">
                <Input placeholder="Search logs..." className="w-auto" />
                <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
                <Button onClick={() => handleExport('csv')}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
              </div>
            </div>
            <Card>
              <Table>
                <TableHeader><TableRow><TableHead>Timestamp</TableHead><TableHead>User</TableHead><TableHead>Action</TableHead><TableHead>Release ID</TableHead><TableHead className="text-right">Status</TableHead></TableRow></TableHeader>
                <TableBody>
                  {isLoading ? Array.from({ length: 5 }).map((_, i) => <TableRow key={i}><TableCell colSpan={5}><div className="h-6 bg-muted animate-pulse rounded-md" /></TableCell></TableRow>) :
                    logs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{log.timestamp.toLocaleString()}</TableCell>
                        <TableCell>{log.user}</TableCell>
                        <TableCell>{log.action}</TableCell>
                        <TableCell>{log.releaseId}</TableCell>
                        <TableCell className="text-right"><Badge variant={log.status === 'Failed' ? 'destructive' : 'secondary'}>{log.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </Card>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}