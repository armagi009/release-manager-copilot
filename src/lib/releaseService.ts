import {
  GitCommit,
  FileText,
  ClipboardCheck,
  Server,
  AlertTriangle,
  CheckCircle2,
  Rocket,
  Flag,
  ShieldCheck,
  Hourglass,
  UserCheck,
  XCircle,
  Repeat,
  Bot,
  User,
  Layers,
  Calendar,
  Zap,
  Shield,
  RotateCw,
  FlaskConical,
  ListChecks,
  LucideIcon,
} from 'lucide-react';
import { chatService } from './chat';
// Types
export type ReleaseStatus = 'Planned' | 'In Progress' | 'Completed' | 'Blocked' | 'Emergency' | 'Rehearsal';
export type StepStatus = 'Pending' | 'In Progress' | 'Completed' | 'Skipped' | 'Failed';
export type StepType = 'Automated' | 'Manual' | 'Enforced';
export interface ToolIntegration {
  name: string;
  icon: LucideIcon;
}
export interface ReleaseStep {
  id: string;
  title: string;
  status: StepStatus;
  type: StepType;
  description: string;
  triggers: string[];
  outputs: string[];
  integrations: ToolIntegration[];
  evidence?: { name: string; url: string }[];
}
export interface Release {
  id: string;
  name: string;
  version: string;
  status: ReleaseStatus;
  riskScore: number;
  scheduledAt: Date;
  completedAt?: Date;
  steps: ReleaseStep[];
}
// Mock Data
const toolMap: Record<string, ToolIntegration> = {
  Jira: { name: 'Jira', icon: Layers },
  Jenkins: { name: 'Jenkins', icon: Server },
  ServiceNow: { name: 'ServiceNow', icon: ShieldCheck },
  Splunk: { name: 'Splunk', icon: FileText },
  TestRail: { name: 'TestRail', icon: ClipboardCheck },
  GitHub: { name: 'GitHub', icon: GitCommit },
  Teams: { name: 'MS Teams', icon: User },
  Confluence: { name: 'Confluence', icon: FileText },
  ADO: { name: 'Azure DevOps', icon: Server },
  Kubernetes: { name: 'Kubernetes', icon: Rocket },
  PowerBI: { name: 'Power BI', icon: FileText },
};
const mockReleases: Release[] = [
  {
    id: 'REL-2024-001',
    name: 'Q3 Platform Update',
    version: 'v2.8.1',
    status: 'Blocked',
    riskScore: 85,
    scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    steps: [
      {
        id: 'step-1-1',
        title: 'Preflight Aggregation',
        status: 'Completed',
        type: 'Automated',
        description: 'Gathers all required data from integrated systems to build a release health summary.',
        triggers: ['Release window scheduled'],
        outputs: ['Release Health Summary', 'Risk Score'],
        integrations: [toolMap.Jira, toolMap.Jenkins, toolMap.TestRail, toolMap.Splunk, toolMap.ServiceNow],
        evidence: [{ name: 'Health Summary.pdf', url: '#' }],
      },
      {
        id: 'step-1-2',
        title: 'RM Review & Triage',
        status: 'Failed',
        type: 'Manual',
        description: 'Release Manager reviews the aggregated data and AI-generated recommendations.',
        triggers: ['Preflight aggregation complete'],
        outputs: ['Go/No-Go decision'],
        integrations: [toolMap.Confluence, toolMap.Jira],
      },
      {
        id: 'step-1-3',
        title: 'Create/Update ServiceNow CR',
        status: 'Pending',
        type: 'Automated',
        description: 'Automatically creates or updates the Change Request in ServiceNow with all necessary details.',
        triggers: ['RM Triage Approved'],
        outputs: ['ServiceNow CR ID'],
        integrations: [toolMap.ServiceNow],
      },
    ],
  },
  {
    id: 'REL-2024-002',
    name: 'Mobile App Hotfix',
    version: 'v1.2.1-hotfix',
    status: 'Emergency',
    riskScore: 45,
    scheduledAt: new Date(),
    steps: [
       {
        id: 'step-2-1',
        title: 'Incident Detection',
        status: 'Completed',
        type: 'Automated',
        description: 'Ingests alert from monitoring and drafts an incident summary and hotfix plan.',
        triggers: ['P1 incident detected in Splunk'],
        outputs: ['Incident Summary', 'Hotfix Plan Draft'],
        integrations: [toolMap.Splunk, toolMap.Confluence],
      },
      {
        id: 'step-2-2',
        title: 'Emergency CR & CAB Fast-track',
        status: 'In Progress',
        type: 'Automated',
        description: 'Creates an Emergency CR in ServiceNow and tags it for expedited CAB approval.',
        triggers: ['Incident triaged'],
        outputs: ['Emergency CR', 'Emergency Bridge Invite'],
        integrations: [toolMap.ServiceNow, toolMap.Teams],
      },
    ],
  },
  {
    id: 'REL-2024-003',
    name: 'Q2 Feature Rollout',
    version: 'v2.7.0',
    status: 'Completed',
    riskScore: 15,
    scheduledAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    steps: [],
  },
  {
    id: 'REL-2024-004',
    name: 'Database Migration Rehearsal',
    version: 'v3.0.0-dryrun',
    status: 'Rehearsal',
    riskScore: 30,
    scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    steps: [],
  },
];
// Service Implementation
class ReleaseService {
  async listReleases(): Promise<Release[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return JSON.parse(JSON.stringify(mockReleases)); // Deep copy to prevent mutation
  }
  async getReleaseById(id: string): Promise<Release | undefined> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const release = mockReleases.find(r => r.id === id);
    return release ? JSON.parse(JSON.stringify(release)) : undefined;
  }
  async getReleaseHealthSummary(releaseId: string, onChunk: (chunk: string) => void): Promise<void> {
    const release = await this.getReleaseById(releaseId);
    if (!release) {
      onChunk("Error: Release not found.");
      return;
    }
    const prompt = `
      Summarize the health of release "${release.name}" (${release.id}).
      - Version: ${release.version}
      - Status: ${release.status}
      - Risk Score: ${release.riskScore}/100
      - Key Blockers/Issues: ${release.status === 'Blocked' ? 'UAT sign-off missing, 3 high-severity bugs open.' : 'None.'}
      Provide a concise Go/No-Go recommendation with the top 3 risks. Format as markdown.
    `;
    // Use the existing chatService to talk to the agent
    await chatService.sendMessage(prompt, undefined, onChunk);
  }
  async createServiceNowCR(releaseId: string): Promise<{ success: boolean; crId?: string; error?: string }> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`Creating ServiceNow CR for release ${releaseId}`);
    return { success: true, crId: `CHG${Math.floor(100000 + Math.random() * 900000)}` };
  }
}
export const releaseService = new ReleaseService();
// Icon mapping for UI
export const statusIcons: Record<ReleaseStatus, LucideIcon> = {
  Planned: Calendar,
  'In Progress': Hourglass,
  Completed: CheckCircle2,
  Blocked: XCircle,
  Emergency: Zap,
  Rehearsal: FlaskConical,
};
export const stepTypeIcons: Record<StepType, LucideIcon> = {
  Automated: Bot,
  Manual: User,
  Enforced: Shield,
};
export const stepStatusIcons: Record<StepStatus, LucideIcon> = {
  Pending: Hourglass,
  'In Progress': RotateCw,
  Completed: CheckCircle2,
  Skipped: Repeat,
  Failed: XCircle,
};