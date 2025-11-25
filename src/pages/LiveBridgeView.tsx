import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle,
  ChevronRight,
  CircleDot,
  Loader2,
  PauseCircle,
  PlayCircle,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Release, releaseService } from '@/lib/releaseService';
const mockLogs = [
  { time: '10:01:05', level: 'INFO', msg: 'Deployment pipeline triggered for v2.8.1' },
  { time: '10:01:10', level: 'INFO', msg: 'Fetching artifacts from Jenkins build #125...' },
  { time: '10:01:15', level: 'SUCCESS', msg: 'Artifacts validated successfully.' },
  { time: '10:01:20', level: 'INFO', msg: 'Connecting to pre-prod Kubernetes cluster...' },
  { time: '10:01:22', level: 'INFO', msg: 'Applying deployment manifest...' },
  { time: '10:02:05', level: 'WARN', msg: 'Pod "api-gateway-xyz" is taking longer than usual to start.' },
  { time: '10:02:30', level: 'INFO', msg: 'Running post-deployment smoke tests...' },
  { time: '10:02:45', level: 'ERROR', msg: 'Smoke test failed: Endpoint /v1/health returned 503.' },
  { time: '10:02:46', level: 'INFO', msg: 'Policy violation detected: Smoke test failure. Pausing deployment.' },
];
export function LiveBridgeView() {
  const { id } = useParams<{ id: string }>();
  const [release, setRelease] = useState<Release | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [logs, setLogs] = useState<typeof mockLogs>([]);
  useEffect(() => {
    async function fetchRelease() {
      if (!id) return;
      setIsLoading(true);
      const data = await releaseService.getReleaseById(id);
      setRelease(data || null);
      setIsLoading(false);
    }
    fetchRelease();
  }, [id]);
  useEffect(() => {
    if (!isLoading && release) {
      let i = 0;
      const interval = setInterval(() => {
        if (i < mockLogs.length) {
          setLogs((prev) => [...prev, mockLogs[i]]);
          i++;
        } else {
          clearInterval(interval);
        }
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [isLoading, release]);
  const handlePromote = async () => {
    if (!id) return;
    const toastId = toast.loading('Promoting to next stage...');
    const result = await releaseService.promotePipeline(id);
    if (result.success) {
      toast.success(result.message, { id: toastId });
    } else {
      toast.error(result.error, { id: toastId });
    }
  };
  const handlePause = async () => {
    if (!id) return;
    const toastId = toast.loading('Pausing deployment...');
    const result = await releaseService.pausePipeline(id);
    if (result.success) {
      toast.info(result.message, { id: toastId });
    } else {
      toast.error(result.error, { id: toastId });
    }
  };
  if (isLoading) {
    return (
      <AppLayout container>
        <Skeleton className="h-12 w-1/2 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-96 w-full" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </AppLayout>
    );
  }
  if (!release) {
    return (
      <AppLayout container>
        <div className="text-center">
          <h1 className="text-2xl font-bold">Release not found</h1>
        </div>
      </AppLayout>
    );
  }
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <Button variant="ghost" asChild className="mb-4">
              <Link to={`/release/${release.id}`}><ArrowLeft className="mr-2 h-4 w-4" /> Back to Release Flow</Link>
            </Button>
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8">
              <div>
                <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                  <CircleDot className="w-8 h-8 text-blue-500 animate-pulse" />
                  Live Bridge: {release.name}
                </h1>
                <p className="text-muted-foreground text-lg">{release.version}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={handlePause}><PauseCircle className="mr-2 h-4 w-4" /> Pause</Button>
                <Button onClick={handlePromote} disabled={!release.crApproved}>
                  {release.crApproved ? <PlayCircle className="mr-2 h-4 w-4" /> : <ShieldAlert className="mr-2 h-4 w-4" />}
                  Promote
                </Button>
              </div>
            </div>
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Deployment Log</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[500px] w-full bg-muted/50 rounded-md p-4 font-mono text-sm">
                    {logs.map((log, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="flex items-start gap-3 mb-2"
                      >
                        <span className="text-muted-foreground">{log.time}</span>
                        <Badge
                          variant="outline"
                          className={
                            log.level === 'SUCCESS' ? 'text-green-500 border-green-500' :
                            log.level === 'ERROR' ? 'text-red-500 border-red-500' :
                            log.level === 'WARN' ? 'text-yellow-500 border-yellow-500' : ''
                          }
                        >{log.level}</Badge>
                        <span className="flex-1">{log.msg}</span>
                      </motion.div>
                    ))}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Awaiting next log entry...</span>
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
            <div className="lg:sticky top-24 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Current Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Stage</span>
                    <span className="font-semibold">Pre-Prod Deployment</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Health</span>
                    <Badge variant="destructive">Degraded</Badge>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /><span>CR Approved</span></div>
                    <div className="flex items-center gap-2"><XCircle className="w-4 h-4 text-red-500" /><span>Smoke Tests Failed</span></div>
                    <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /><span>Security Scan Passed</span></div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>AI Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">Deployment paused.</span> Smoke tests are failing on the health endpoint, indicating a potential configuration issue or service startup failure. Recommend investigating pod logs before promoting.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}