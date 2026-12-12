---
"@icebreakers/monorepo-templates": minor
---

Migrate the Vue + Hono and Hono server templates to the stable Cloudflare cf CLI and typed `cloudflare.config.ts`. Keep read-only Worker type checks, and add scripts for deployment dry runs and preview version uploads. The Hono server uses Wrangler as its build and development delegate.
