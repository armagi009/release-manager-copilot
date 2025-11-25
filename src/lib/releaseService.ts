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
export interface PolicyConfig {
  canaryThreshold: number;
  requireMultiSignOff: boolean;
}
export interface AuditLog {
  id: string;
  timestamp: Date;
  user: string;
  action: string;
  releaseId: string;
  status: 'Success' | 'Failed';
}
export type AuditFilters = {
  releaseId?: string;
  user?: string;
  status?: 'Success' | 'Failed';
};
// Service Implementation
class ReleaseService {
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
      throw new Error(errorData.error || 'An unknown error occurred');
    }
    return response.json() as Promise<T>;
  }
  async listReleases(): Promise<Release[]> {
    try {
      const response = await fetch('/api/releases');
      const result = await this.handleResponse<{ success: boolean, data: Release[] }>(response);
      if (result.success && result.data) {
        return result.data.map(r => ({ ...r, scheduledAt: new Date(r.scheduledAt), completedAt: r.completedAt ? new Date(r.completedAt) : undefined }));
      }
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
        const r = result.data;
        return { ...r, scheduledAt: new Date(r.scheduledAt), completedAt: r.completedAt ? new Date(r.completedAt) : undefined };
      }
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
      return await this.handleResponse(response);
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Network error' };
    }
  }
  async promotePipeline(releaseId: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`/api/releases/${releaseId}/promote`, { method: 'POST' });
      return await this.handleResponse(response);
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Network error' };
    }
  }
  async pausePipeline(releaseId: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const response = await fetch(`/api/releases/${releaseId}/pause`, { method: 'POST' });
      return await this.handleResponse(response);
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Network error' };
    }
  }
  async createPolicy(policy: PolicyConfig) {
    return this.handleResponse(await fetch('/api/policies', { method: 'POST', body: JSON.stringify(policy), headers: { 'Content-Type': 'application/json' } }));
  }
  async getPolicies(): Promise<{ success: boolean, data: PolicyConfig }> {
    return this.handleResponse(await fetch('/api/policies'));
  }
  async deployCanary(releaseId: string, weights: number) {
    return this.handleResponse(await fetch(`/api/canary/${releaseId}/deploy`, { method: 'POST', body: JSON.stringify({ weights }), headers: { 'Content-Type': 'application/json' } }));
  }
  async promoteCanary(releaseId: string) {
    return this.handleResponse(await fetch(`/api/canary/${releaseId}/promote`, { method: 'POST' }));
  }
  async getAuditLogs(filters?: AuditFilters): Promise<AuditLog[]> {
    const params = filters ? `?${new URLSearchParams(filters as Record<string, string>)}` : '';
    try {
      const response = await fetch('/api/audit' + params);
      const result = await this.handleResponse<{ success: boolean, data: AuditLog[] }>(response);
      if (result.success && Array.isArray(result.data)) {
          return result.data.map(log => ({...log, timestamp: new Date(log.timestamp)}));
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
      return [];
    }
  }
  async exportReport(format: 'csv' | 'json'): Promise<{ success: boolean, data: { url: string }, error?: string }> {
    return this.handleResponse(await fetch(`/api/reports/export?format=${format}`, { method: 'POST' }));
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