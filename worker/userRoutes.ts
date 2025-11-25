import { Hono } from "hono";
import { getAgentByName } from 'agents';
import { ChatAgent } from './agent';
import { API_RESPONSES } from './config';
import { Env, getAppController, registerSession, unregisterSession } from "./core-utils";
import { Layers, Server, ShieldCheck, FileText, ClipboardCheck, GitCommit, User, Rocket } from 'lucide-react';
// Mock Data Store
const toolMap = {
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
const mockReleases = [
  {
    id: 'REL-2024-001',
    name: 'Q3 Platform Update',
    version: 'v2.8.1',
    status: 'Blocked',
    riskScore: 85,
    scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    crApproved: false,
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
    crApproved: true,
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
    crApproved: true,
    steps: [],
  },
  {
    id: 'REL-2024-004',
    name: 'Database Migration Rehearsal',
    version: 'v3.0.0-dryrun',
    status: 'Rehearsal',
    riskScore: 30,
    scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    crApproved: true,
    steps: [],
  },
];
const mockAuditLogs = [
    { id: 'AUD-001', timestamp: new Date(), user: 'RM-Copilot', action: 'Created ServiceNow CR CHG12345', releaseId: 'REL-2024-001', status: 'Success' },
    { id: 'AUD-002', timestamp: new Date(Date.now() - 10000), user: 'jane.doe@example.com', action: 'Approved Go/No-Go for Q3 Platform Update', releaseId: 'REL-2024-001', status: 'Success' },
    { id: 'AUD-003', timestamp: new Date(Date.now() - 20000), user: 'RM-Copilot', action: 'Promotion to Pre-Prod failed: CR not approved', releaseId: 'REL-2024-001', status: 'Failed' },
    { id: 'AUD-004', timestamp: new Date(Date.now() - 30000), user: 'RM-Copilot', action: 'Initiated canary deployment for Mobile App Hotfix', releaseId: 'REL-2024-002', status: 'Success' },
];
/**
 * DO NOT MODIFY THIS FUNCTION. Only for your reference.
 */
export function coreRoutes(app: Hono<{ Bindings: Env }>) {
    // Use this API for conversations. **DO NOT MODIFY**
    app.all('/api/chat/:sessionId/*', async (c) => {
        try {
        const sessionId = c.req.param('sessionId');
        const agent = await getAgentByName<Env, ChatAgent>(c.env.CHAT_AGENT, sessionId); // Get existing agent or create a new one if it doesn't exist, with sessionId as the name
        const url = new URL(c.req.url);
        url.pathname = url.pathname.replace(`/api/chat/${sessionId}`, '');
        return agent.fetch(new Request(url.toString(), {
            method: c.req.method,
            headers: c.req.header(),
            body: c.req.method === 'GET' || c.req.method === 'DELETE' ? undefined : c.req.raw.body
        }));
        } catch (error) {
        console.error('Agent routing error:', error);
        return c.json({
            success: false,
            error: API_RESPONSES.AGENT_ROUTING_FAILED
        }, { status: 500 });
        }
    });
}
export function userRoutes(app: Hono<{ Bindings: Env }>) {
    // Release Management Routes
    app.get('/api/releases', (c) => {
        return c.json({ success: true, data: mockReleases });
    });
    app.get('/api/releases/:id', (c) => {
        const { id } = c.req.param();
        const release = mockReleases.find(r => r.id === id);
        if (release) {
            return c.json({ success: true, data: release });
        }
        return c.json({ success: false, error: 'Release not found' }, 404);
    });
    app.post('/api/releases/:id/preflight', (c) => {
        const { id } = c.req.param();
        console.log(`[Worker] Running preflight for release ${id}`);
        return c.json({ success: true, message: `Preflight checks initiated for ${id}` });
    });
    app.post('/api/releases/:id/createCR', (c) => {
        const { id } = c.req.param();
        const release = mockReleases.find(r => r.id === id);
        if (release) {
            release.crApproved = true; // Mock approval on creation for demo
        }
        const crId = `CHG${Math.floor(100000 + Math.random() * 900000)}`;
        console.log(`[Worker] Creating ServiceNow CR ${crId} for release ${id}`);
        return c.json({ success: true, crId });
    });
    app.post('/api/releases/:id/promote', (c) => {
        const { id } = c.req.param();
        const release = mockReleases.find(r => r.id === id);
        if (!release) {
            return c.json({ success: false, error: 'Release not found' }, 404);
        }
        // Enforcement check
        if (!release.crApproved) {
            console.warn(`[Worker] Promotion blocked for ${id}: CR not approved.`);
            return c.json({ success: false, error: 'Promotion failed: ServiceNow CR is not approved.' }, 403);
        }
        console.log(`[Worker] Promoting release ${id}`);
        return c.json({ success: true, message: `Release ${id} promoted successfully.` });
    });
    app.post('/api/releases/:id/pause', (c) => {
        const { id } = c.req.param();
        console.log(`[Worker] Pausing release ${id}`);
        return c.json({ success: true, message: `Release ${id} paused.` });
    });
    // Policy & Canary Routes
    app.get('/api/policies', (c) => c.json({ success: true, data: { canaryThreshold: 5, requireMultiSignOff: true } }));
    app.post('/api/policies', (c) => c.json({ success: true, message: 'Policy updated successfully' }));
    app.post('/api/canary/:releaseId/deploy', (c) => c.json({ success: true, message: `Canary deployment started for ${c.req.param('releaseId')}` }));
    app.post('/api/canary/:releaseId/promote', (c) => c.json({ success: true, message: `Canary for ${c.req.param('releaseId')} promoted to 100%` }));
    // Audit & Reporting Routes
    app.get('/api/audit', (c) => c.json({ success: true, data: mockAuditLogs }));
    app.post('/api/reports/export', (c) => c.json({ success: true, data: { url: '/mock-report.csv' } }));
    // Session Management Routes
    app.get('/api/sessions', async (c) => {
        try {
            const controller = getAppController(c.env);
            const sessions = await controller.listSessions();
            return c.json({ success: true, data: sessions });
        } catch (error) {
            console.error('Failed to list sessions:', error);
            return c.json({ success: false, error: 'Failed to retrieve sessions' }, { status: 500 });
        }
    });
    app.post('/api/sessions', async (c) => {
        try {
            const body = await c.req.json().catch(() => ({}));
            const { title, sessionId: providedSessionId, firstMessage } = body;
            const sessionId = providedSessionId || crypto.randomUUID();
            let sessionTitle = title;
            if (!sessionTitle) {
                const now = new Date();
                const dateTime = now.toLocaleString([], { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
                if (firstMessage && firstMessage.trim()) {
                    const cleanMessage = firstMessage.trim().replace(/\s+/g, ' ');
                    const truncated = cleanMessage.length > 40 ? cleanMessage.slice(0, 37) + '...' : cleanMessage;
                    sessionTitle = `${truncated} • ${dateTime}`;
                } else {
                    sessionTitle = `Chat ${dateTime}`;
                }
            }
            await registerSession(c.env, sessionId, sessionTitle);
            return c.json({ success: true, data: { sessionId, title: sessionTitle } });
        } catch (error) {
            console.error('Failed to create session:', error);
            return c.json({ success: false, error: 'Failed to create session' }, { status: 500 });
        }
    });
    app.delete('/api/sessions/:sessionId', async (c) => {
        try {
            const sessionId = c.req.param('sessionId');
            const deleted = await unregisterSession(c.env, sessionId);
            if (!deleted) {
                return c.json({ success: false, error: 'Session not found' }, { status: 404 });
            }
            return c.json({ success: true, data: { deleted: true } });
        } catch (error) {
            console.error('Failed to delete session:', error);
            return c.json({ success: false, error: 'Failed to delete session' }, { status: 500 });
        }
    });
}