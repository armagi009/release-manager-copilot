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
  crApproved?: boolean;
}
// Service Implementation
class ReleaseService {
  private async handleResponse<T>(response: Response): Promise<{ success: boolean; data?: T; error?: string }> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
      return { success: false, error: errorData.error || 'An unknown error occurred' };
    }
    return response.json();
  }
  async listReleases(): Promise<Release[]> {
    try {
      const response = await fetch('/api/releases');
      const result = await this.handleResponse<{ success: boolean, data: Release[] }>(response);
      if (result.success && result.data) {
        return result.data.data.map(r => ({ ...r, scheduledAt: new Date(r.scheduledAt), completedAt: r.completedAt ? new Date(r.completedAt) : undefined }));
      }
      console.error('Failed to list releases:', result.error);
      return [];
    } catch (error) {
      console.error('Network error listing releases:', error);
      return [];
    }
  }
  async getReleaseById(id: string): Promise<Release | undefined> {
    try {
      const response = await fetch(`/api/releases/${id}`);
      const result = await this.handleResponse<{ success: boolean, data: Release }>(response);
      if (result.success && result.data) {
        const r = result.data.data;
        return { ...r, scheduledAt: new Date(r.scheduledAt), completedAt: r.completedAt ? new Date(r.completedAt) : undefined };
      }
      console.error(`Failed to get release ${id}:`, result.error);
      return undefined;
    } catch (error) {
      console.error(`Network error getting release ${id}:`, error);
      return undefined;
    }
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
    await chatService.sendMessage(prompt, undefined, onChunk);
  }
  async createServiceNowCR(releaseId: string): Promise<{ success: boolean; crId?: string; error?: string }> {
    try {
      const response = await fetch(`/api/releases/${releaseId}/createCR`, { method: 'POST' });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Network error creating CR:', error);
      return { success: false, error: 'Network error' };
    }
  }
  async promotePipeline(releaseId: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`/api/releases/${releaseId}/promote`, { method: 'POST' });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Network error promoting pipeline:', error);
      return { success: false, error: 'Network error' };
    }
  }
  async pausePipeline(releaseId: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`/api/releases/${releaseId}/pause`, { method: 'POST' });
      return this.handleResponse(response);
    } catch (error) {
      console.error('Network error pausing pipeline:', error);
      return { success: false, error: 'Network error' };
    }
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