# Release Manager Copilot

[cloudflarebutton]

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
- **Integrations**: Model Context Protocol (MCP) for tools, support for CI/CD (Jenkins, Azure DevOps), monitoring (Splunk, Dynatrace), and more.
- **Utilities**: clsx, tailwind-merge, Sonner (toasts), React Hook Form, Zod (validation).
- **Dev Tools**: Bun (package manager), ESLint, Prettier.

## Quick Start

### Prerequisites

- Bun installed (≥1.0): Install from [bun.sh](https://bun.sh).
- Cloudflare account with Workers enabled.
- API keys for Cloudflare AI Gateway (set in `wrangler.jsonc`).

### Installation

1. Clone the repository:
   ```
   git clone <your-repo-url>
   cd release-manager-copilot
   ```

2. Install dependencies with Bun:
   ```
   bun install
   ```

3. Set environment variables in `wrangler.jsonc`:
   - `CF_AI_BASE_URL`: Your Cloudflare AI Gateway URL (e.g., `https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/openai`).
   - `CF_AI_API_KEY`: Your Cloudflare API token with AI access.
   - Optional: `SERPAPI_KEY` for web search tools (if needed for extensions).

4. Generate TypeScript types for Workers:
   ```
   bun run cf-typegen
   ```

## Development

1. Start the development server:
   ```
   bun run dev
   ```
   The app will be available at `http://localhost:3000` (or your configured port).

2. In a separate terminal, deploy and serve the Worker for API routes:
   ```
   bun run deploy --remote false
   ```
   Or use `wrangler dev` for local Worker simulation.

3. Edit frontend files in `src/` (e.g., `src/pages/HomePage.tsx` for the dashboard).
   - Use existing APIs: `/api/chat/:sessionId/*` for AI interactions, `/api/sessions/*` for session management.
   - Extend backend routes in `worker/userRoutes.ts` for custom endpoints (e.g., release integrations).
   - Mock data for flows in `src/lib/` or use TanStack Query for fetching.

4. Build for production:
   ```
   bun run build
   ```

5. Lint and type-check:
   ```
   bun run lint
   ```

### Usage Examples

- **Dashboard Navigation**: Land on `/` to view the release calendar. Click a release card to enter Release Detail View.
- **Preflight Summary**: In Release Detail, click "Summarize Release Health" to trigger AI aggregation via `/api/chat` (displays risk score and blockers).
- **Go/No-Go Decision**: Use the modal for human review; on approve, call Worker endpoint for pipeline promotion.
- **Live Bridge**: During deployment, stream logs and metrics; enforce gates via ServiceNow checks.
- **AI Note**: A footer notice reminds users of AI request limits: "This environment has limited AI requests to Cloudflare AI servers and may throttle across apps."

For custom integrations (e.g., ServiceNow CR creation), implement Worker connectors in `worker/tools.ts` and expose via routes.

## Deployment

Deploy to Cloudflare Workers for global edge execution:

1. Ensure `wrangler.jsonc` is configured with your account ID and bindings.

2. Build the frontend:
   ```
   bun run build
   ```

3. Deploy the Worker (includes assets):
   ```
   bun run deploy
   ```
   Or use Wrangler CLI:
   ```
   npx wrangler deploy
   ```

[cloudflarebutton]

The app will be live at `https://<project-name>.<your-subdomain>.workers.dev`. Assets are served via Cloudflare's SPA handling.

### Environment Configuration

- Update `vars` in `wrangler.jsonc` for production API keys.
- For custom domains: `npx wrangler deploy --config wrangler.jsonc` with domain bindings.
- Durable Objects: Sessions and audits persist via `CHAT_AGENT` and `APP_CONTROLLER` bindings.

Monitor deployments via Cloudflare Dashboard > Workers > Your Project.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/amazing-feature`.
3. Commit changes: `git commit -m 'Add amazing feature'`.
4. Push: `git push origin feature/amazing-feature`.
5. Open a Pull Request.

Follow the code style (ESLint enforced) and ensure no runtime errors. Test AI integrations with rate limits in mind.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.