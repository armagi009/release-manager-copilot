# Release Manager Copilot
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/armagi009/release-manager-copilot)
Release Manager Copilot (RMC) is an opinionated, visually excellent web application that assists Release Managers (RMs) in orchestrating the full release lifecycle: planned releases, emergency/hotfixes, rollbacks, canary/phased rollouts, and rehearsals. RMC aggregates data from CI/CD pipelines, issue trackers, testing systems, and monitoring tools; performs AI-driven summarization and risk scoring; generates evidence, runbooks, and Change Requests (CRs); enforces governance via pipeline gates (e.g., Jenkins, Azure DevOps); and automates communications (e.g., Teams, Slack) while ensuring human-in-the-loop controls.
Built on Cloudflare Workers with Durable Objects for state management, RMC provides a polished, responsive UI using React and shadcn/ui, integrated with AI capabilities via Cloudflare AI Gateway for summarization and decision support.
## Key Features
- **Dashboard (Home)**: Release calendar, health snapshots, top-risk cards, and quick actions for new releases or emergencies.
- **Release Detail / Flow View**: Interactive step-by-step workflows for all release types, showing triggers, tool integrations, decisions, automation points, and audit evidence.
- **Live Bridge / Run View**: Real-time deployment monitoring with logs, streaming AI summaries, policy enforcement, and controls (pause/promote/rollback).
- **Integrations & Settings**: Configure service accounts, RBAC, connectors (ServiceNow, Jenkins, Jira, etc.), and policies (canary thresholds, approval rules).
- **Audit & Reports**: Searchable logs, compliance dashboards, and Power BI links for KPIs and historical analysis.
- **AI Capabilities**: Automated data ingestion, risk scoring with Go/No-Go recommendations, CR drafting, and natural language summaries (note: AI requests are rate-limited across Cloudflare environments).
- **Enforcement & Governance**: Integrates with ServiceNow for CR approvals, CI/CD pipelines for gates, and monitoring for auto-actions; logs all events for audit compliance.
- **Visual Excellence**: Modern, responsive UI with smooth animations, micro-interactions, and shadcn/ui components for intuitive workflows.
RMC supports tools like Jira, Jenkins, ServiceNow, Splunk, Kubernetes, and more, with least-privilege integrations and robust error handling.
## Technology Stack
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS v3, shadcn/ui, Framer Motion (animations), Lucide React (icons), Recharts (charts), React Router (routing), Zustand (state), TanStack Query (data fetching).
- **Backend**: Cloudflare Workers, Durable Objects (state/audit), Hono (routing), OpenAI SDK (via Cloudflare AI Gateway), Agents SDK.
- **Utilities**: clsx, tailwind-merge, Sonner (toasts), React Hook Form, Zod (validation).
- **Dev Tools**: Bun (package manager), ESLint.
## Quick Start
### Prerequisites
- Bun installed (≥1.0): Install from [bun.sh](https://bun.sh).
- Cloudflare account with Workers enabled.
- API keys for Cloudflare AI Gateway (set in `wrangler.jsonc`).
### Installation
1. Clone the repository and install dependencies:
   ```bash
   git clone <your-repo-url>
   cd release-manager-copilot
   bun install
   ```
2. Set environment variables in `wrangler.jsonc`.
3. Generate TypeScript types for Workers: `bun run cf-typegen`.
## Development
1. Start the development server: `bun run dev`.
2. Edit frontend files in `src/`. Backend routes are in `worker/userRoutes.ts`.
## Production Hardening & Enterprise Rollout
### Security & RBAC
- **Role-Based Access Control (RBAC)** is enforced on the frontend for UI visibility and on the backend for API access.
- The current implementation uses a mock role stored in `localStorage` for demonstration. In a production environment, this should be replaced with a proper authentication token (e.g., JWT) from your identity provider.
- **Roles**:
  - `admin`: Full access to settings, policies, and all release actions.
  - `developer`: Read-only access to release flows and logs.
  - `auditor`: Read-only access to audit logs and reports.
### SSO Integration
- The "Mock SSO Login" button simulates a single sign-on flow by pre-filling credentials or setting a session token.
- To integrate with a real SSO provider (e.g., Okta, Auth0, Azure AD), you would replace the mock logic with an authentication library (like `@auth0/auth0-react` or `msal-react`) and protect routes/components based on the user's authentication state and roles.
### Compliance (SOC2, etc.)
- **Audit Trail**: All significant actions performed by users or the Copilot are logged and available in the "Audit & Reports" view. This provides a comprehensive audit trail required for compliance standards like SOC2.
- **Data Export**: Audit logs can be exported in CSV/JSON format for external analysis or archival. For production, this can be configured to push logs directly to a SIEM or data warehouse.
- **Enforcement**: Policy-based gates (e.g., requiring ServiceNow CR approval before deployment) are enforced by the backend, ensuring that compliance rules are not bypassed.
### Testing
- **Unit & Integration Tests**: A testing framework like Vitest or Jest should be added to the project.
  - Mock `releaseService.ts` to test UI components in isolation without making real API calls.
  - Write tests for backend worker routes to validate logic, especially for policy enforcement and RBAC checks.
- **End-to-End (E2E) Tests**: Use a framework like Playwright or Cypress to test critical user journeys, such as creating a release, approving a CR, and running a deployment.
- **Chaos/Rehearsal Automation**: The "Release Rehearsal" flow can be used to run mock deployments against a staging environment to validate runbooks and automation before a real production release.
### Production Deployment Runbook
1. **Configure Secrets**: In the Cloudflare Dashboard, add production secrets for all service account API keys (ServiceNow, Jenkins, etc.). Do not store production keys in `wrangler.jsonc`.
2. **Set Production Variables**: Update `wrangler.jsonc` with production environment variables, or use environment-specific configurations (`wrangler.toml`).
3. **Build Assets**: Run `bun run build` to create a production-optimized build of the frontend application.
4. **Deploy Worker**: Run `bun run deploy` to publish the worker and static assets to your Cloudflare account.
5. **Custom Domain**: Configure a custom domain for your Worker in the Cloudflare Dashboard for a professional, branded URL.
6. **Monitoring**: Use the Cloudflare Dashboard to monitor Worker invocations, performance, and errors. Set up alerts for high error rates or latency spikes.
## Deployment
Deploy to Cloudflare Workers for global edge execution:
```bash
# Build the frontend
bun run build
# Deploy the Worker and assets
bun run deploy
```
The app will be live at `https://<project-name>.<your-subdomain>.workers.dev`.
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/armagi009/release-manager-copilot)