import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Flag,
  GitCommit,
  Loader2,
  Play,
  Rocket,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster, toast } from 'sonner';
import { Release, releaseService } from '@/lib/releaseService';
import { FlowStepCard } from '@/components/FlowStepCard';
import { Separator } from '@/components/ui/separator';
export function ReleaseDetailView() {
  const { id } = useParams<{ id: string }>();
  const [release, setRelease] = useState<Release | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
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
  const handleSummarize = async () => {
    if (!id) return;
    setIsModalOpen(true);
    setIsSummarizing(true);
    setSummary('');
    await releaseService.getReleaseHealthSummary(id, (chunk) => {
      setSummary((prev) => prev + chunk);
    });
    setIsSummarizing(false);
  };
  const handleCreateCR = async () => {
    if (!id) return;
    const toastId = toast.loading('Creating ServiceNow CR...');
    const result = await releaseService.createServiceNowCR(id);
    if (result.success) {
      toast.success(`CR ${result.crId} created successfully!`, { id: toastId });
      // Refresh release data to reflect CR approval
      const data = await releaseService.getReleaseById(id);
      setRelease(data || null);
    } else {
      toast.error(result.error || 'Failed to create CR.', { id: toastId });
    }
  };
  if (isLoading) {
    return (
      <AppLayout container>
        <div className="space-y-8">
          <Skeleton className="h-12 w-1/2" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
            </div>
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
          <p className="text-muted-foreground">The release you are looking for does not exist.</p>
          <Button asChild className="mt-4">
            <Link to="/">Back to Dashboard</Link>
          </Button>
        </div>
      </AppLayout>
    );
  }
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Button variant="ghost" asChild className="mb-4">
              <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Link>
            </Button>
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-8">
              <div>
                <h1 className="text-4xl font-bold tracking-tight">{release.name}</h1>
                <p className="text-muted-foreground text-lg">{release.version}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={handleSummarize}>Get Go/No-Go Summary</Button>
                <Button variant="outline" onClick={handleCreateCR}>Create CR</Button>
                <Button asChild>
                  <Link to={`/bridge/${release.id}`}><Play className="mr-2 h-4 w-4" /> Open Live Bridge</Link>
                </Button>
              </div>
            </div>
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-2xl font-semibold">Release Flow</h2>
              {release.steps.length > 0 ? release.steps.map((step, index) => (
                <FlowStepCard
                  key={step.id}
                  step={step}
                  isFirst={index === 0}
                  isLast={index === release.steps.length - 1}
                />
              )) : <p className="text-muted-foreground">No steps defined for this release.</p>}
            </div>
            <div className="lg:sticky top-24 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Release Details</CardTitle>
                  <CardDescription>Key information about this release.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span className="font-medium">{release.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Risk Score</span>
                    <span className="font-medium">{release.riskScore} / 100</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">CR Approved</span>
                    {release.crApproved ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Scheduled</span>
                    <span>{new Date(release.scheduledAt).toLocaleString()}</span>
                  </div>
                  {release.completedAt && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Completed</span>
                      <span>{new Date(release.completedAt).toLocaleString()}</span>
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Evidence</CardTitle>
                  <CardDescription>Attached artifacts and documents.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start gap-2"><FileText className="w-4 h-4" /> Runbook.docx</Button>
                  <Button variant="outline" className="w-full justify-start gap-2"><GitCommit className="w-4 h-4" /> Commit Log</Button>
                  <Button variant="outline" className="w-full justify-start gap-2"><ShieldCheck className="w-4 h-4" /> Security Scan.pdf</Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Rocket className="w-5 h-5" /> Go/No-Go Summary</DialogTitle>
            <DialogDescription>
              AI-generated summary of release health and potential risks.
            </DialogDescription>
          </DialogHeader>
          <div className="prose dark:prose-invert max-h-[50vh] overflow-y-auto p-1">
            {isSummarizing ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <div dangerouslySetInnerHTML={{ __html: summary.replace(/\n/g, '<br />') }} />
            )}
          </div>
          <Separator />
          <p className="text-xs text-muted-foreground text-center px-4">
            AI-generated content may be inaccurate. Environment has limited AI requests which may be throttled.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Close</Button>
            <Button className="bg-red-600 hover:bg-red-700"><XCircle className="mr-2 h-4 w-4" /> Declare No-Go</Button>
            <Button className="bg-green-600 hover:bg-green-700"><CheckCircle2 className="mr-2 h-4 w-4" /> Approve & Proceed</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster richColors />
    </AppLayout>
  );
}