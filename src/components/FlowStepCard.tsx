import { motion } from 'framer-motion';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ReleaseStep, stepStatusIcons, stepTypeIcons } from '@/lib/releaseService';
interface FlowStepCardProps {
  step: ReleaseStep;
  isFirst: boolean;
  isLast: boolean;
}
export function FlowStepCard({ step, isFirst, isLast }: FlowStepCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const StatusIcon = stepStatusIcons[step.status];
  const TypeIcon = stepTypeIcons[step.type];
  const statusColors: Record<typeof step.status, string> = {
    Pending: 'border-gray-500 text-gray-500',
    'In Progress': 'border-blue-500 text-blue-500 animate-pulse',
    Completed: 'border-green-500 text-green-500',
    Skipped: 'border-yellow-500 text-yellow-500',
    Failed: 'border-red-500 text-red-500',
  };
  return (
    <div className="relative flex items-start">
      {/* Timeline Connector */}
      <div className="flex flex-col items-center mr-6">
        <div
          className={cn(
            'w-0.5 h-6 bg-border',
            isFirst ? 'opacity-0' : 'opacity-100'
          )}
        />
        <div
          className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center border-2',
            statusColors[step.status]
          )}
        >
          <StatusIcon className="w-5 h-5" />
        </div>
        <div
          className={cn(
            'w-0.5 flex-1 bg-border',
            isLast ? 'opacity-0' : 'opacity-100'
          )}
        />
      </div>
      {/* Card Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1"
      >
        <Card className="w-full hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
            <div className="flex items-center gap-4">
              <CardTitle className="text-lg font-semibold">{step.title}</CardTitle>
              <Badge variant={step.status === 'Failed' ? 'destructive' : 'secondary'}>{step.status}</Badge>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <TypeIcon className="w-4 h-4" />
                <span>{step.type}</span>
              </div>
              <Button variant="ghost" size="icon">
                {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </Button>
            </div>
          </CardHeader>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <CardContent className="pt-0">
                <Separator className="mb-4" />
                <p className="text-muted-foreground mb-6">{step.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                  <div>
                    <h4 className="font-semibold mb-2">Triggers</h4>
                    <ul className="list-disc list-inside text-muted-foreground">
                      {step.triggers.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Outputs</h4>
                    <ul className="list-disc list-inside text-muted-foreground">
                      {step.outputs.map((o, i) => <li key={i}>{o}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Integrations</h4>
                    <div className="flex flex-wrap gap-2">
                      {step.integrations.map((tool) => (
                        <Badge key={tool.name} variant="outline" className="flex items-center gap-1.5">
                          <tool.icon className="w-3 h-3" />
                          {tool.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                {step.evidence && step.evidence.length > 0 && (
                  <div className="mt-6">
                    <h4 className="font-semibold mb-2">Evidence</h4>
                    {step.evidence.map((e, i) => (
                      <Button key={i} variant="link" asChild className="p-0 h-auto">
                        <a href={e.url} target="_blank" rel="noopener noreferrer">{e.name}</a>
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </motion.div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}