import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Filter,
  Rocket,
  Zap,
} from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Release, releaseService, statusIcons } from '@/lib/releaseService';
import { Toaster } from '@/components/ui/sonner';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
function ReleaseCard({ release }: { release: Release }) {
  const StatusIcon = statusIcons[release.status] || Rocket;
  const riskColor = release.riskScore > 75 ? 'text-red-500' : release.riskScore > 50 ? 'text-yellow-500' : 'text-green-500';
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="h-full flex flex-col hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg">{release.name}</CardTitle>
              <CardDescription>{release.version}</CardDescription>
            </div>
            <Badge variant={release.status === 'Blocked' || release.status === 'Emergency' ? 'destructive' : 'secondary'}>
              <StatusIcon className="w-3 h-3 mr-1.5" />
              {release.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-grow">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Risk Score</p>
            <div className="flex items-center gap-2">
              <Progress value={release.riskScore} className="w-full" />
              <span className={`font-bold ${riskColor}`}>{release.riskScore}</span>
            </div>
            <p className="text-xs text-muted-foreground pt-2">
              Scheduled for: {new Date(release.scheduledAt).toLocaleDateString()}
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button asChild className="w-full">
            <Link to={`/release/${release.id}`}>
              View Details <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
export function HomePage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function loadReleases() {
      setIsLoading(true);
      try {
        const data = await releaseService.listReleases();
        setReleases(data || []);
      } catch (e) {
        console.error('Failed to load releases:', e);
        setReleases([]); // Set to empty array on error to prevent crashes
      } finally {
        setIsLoading(false);
      }
    }
    loadReleases();
  }, []);
  const topRiskReleases = [...releases]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);
  return (
    <AppLayout>
      <div className="relative min-h-screen bg-background">
        <ThemeToggle />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center mb-12"
            >
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
                Release Manager Copilot
              </h1>
              <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                Your AI-powered partner for seamless, governed, and automated software releases.
              </p>
            </motion.div>
            <section className="space-y-8">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight mb-4 flex items-center">
                  <AlertTriangle className="w-6 h-6 mr-3 text-yellow-500" />
                  Top Risk Releases
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {isLoading
                    ? Array.from({ length: 3 }).map((_, i) => (
                        <Card key={i}>
                          <CardHeader><Skeleton className="h-6 w-3/4" /></CardHeader>
                          <CardContent><Skeleton className="h-10 w-full" /></CardContent>
                          <CardFooter><Skeleton className="h-10 w-full" /></CardFooter>
                        </Card>
                      ))
                    : topRiskReleases.map((release) => (
                        <ReleaseCard key={release.id} release={release} />
                      ))}
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-semibold tracking-tight flex items-center">
                    <Calendar className="w-6 h-6 mr-3" />
                    Upcoming & Recent Releases
                  </h2>
                  <Button variant="outline"><Filter className="w-4 h-4 mr-2" /> Filter</Button>
                </div>
                <Card>
                  <CardContent className="p-0">
                    <div className="divide-y divide-border">
                      {isLoading
                        ? Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="p-4 flex justify-between items-center">
                              <Skeleton className="h-6 w-1/2" />
                              <Skeleton className="h-8 w-24" />
                            </div>
                          ))
                        : releases.map((release) => {
                            const StatusIcon = statusIcons[release.status] || Rocket;
                            return (
                              <div key={release.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:bg-accent transition-colors">
                                <div className="flex items-center gap-4">
                                  <StatusIcon className="w-5 h-5 text-muted-foreground" />
                                  <div>
                                    <Link to={`/release/${release.id}`} className="font-semibold hover:underline">{release.name}</Link>
                                    <p className="text-sm text-muted-foreground">{release.version}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4 self-end sm:self-center">
                                  <Badge variant={release.status === 'Blocked' || release.status === 'Emergency' ? 'destructive' : 'secondary'}>
                                    {release.status}
                                  </Badge>
                                  <Button asChild size="sm" variant="ghost">
                                    <Link to={`/release/${release.id}`}>View <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>
          </div>
        </main>
        <footer className="text-center py-6 text-sm text-muted-foreground">
          <p>AI request limits apply and may be throttled. Built with ❤️ at Cloudflare.</p>
        </footer>
        <Toaster richColors />
      </div>
    </AppLayout>
  );
}