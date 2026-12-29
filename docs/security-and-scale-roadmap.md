# SmartFarm security and scale roadmap

This document records the infrastructure topics to learn and introduce in stages. It is a roadmap, not a requirement to install every technology before the farm has a reason to use it. A hosted monolith with Supabase can serve an early product safely when its data policies, deployment settings, and operations are configured well.

## Current application baseline

- [x] Supabase Auth session claims are checked in the root `proxy.ts` before dashboard pages are served. Database policies remain the authorization boundary for farm rows.
- [x] The existing SQL migration enables row-level security and owner policies for farm tables. Confirm the migration is applied in the target Supabase project and assign owners to any existing rows before relying on those records.
- [ ] Apply `supabase/migrations/20261229000200_security_indexes_and_anon_grants.sql` in Supabase to revoke anonymous table grants and add owner/query indexes.
- [x] Auth callback destinations are restricted to normalized same-origin dashboard paths.
- [x] Supabase session cookies use `SameSite=Lax` and become `Secure` in production HTTPS deployments.
- [x] `.env.local` is ignored by Git. `NEXT_PUBLIC_SUPABASE_*` values are browser-visible project configuration. Never put a Supabase secret or service-role key in a `NEXT_PUBLIC_` variable or browser module.
- [x] The public market-price route fetches only an HDX resource on the `data.humdata.org` host, has bounded request timeouts, and revalidates upstream data hourly.
- [x] The app sets a baseline Content Security Policy and browser security headers in `next.config.ts`. The policy currently allows inline scripts and styles for Next.js and the theme runtime. A per-request nonce policy remains a later hardening task because it changes rendering and caching behavior.
- [x] The installed Next.js version is 16.5.3, above the 16.5.2 patch floor stated in the [December 2026 security release](https://nextjs.org/blog/december-2026-security-release).
- [x] GitHub Actions runs lint, TypeScript, dependency audit, and production build checks on pushes and pull requests. The workflow does not deploy the app.
- [x] A separate GitHub Actions security workflow scans complete Git history with Gitleaks, runs repository-wide pre-commit and Semgrep checks on pushes and pull requests, and runs weekly.
- [x] Dependabot checks npm dependencies and GitHub Actions weekly and opens update pull requests.
- [ ] Enable Dependabot alerts in the GitHub repository security settings if alert notifications are wanted. The committed Dependabot YAML configures update pull requests only.
- [x] `.pre-commit-config.yaml` includes whitespace/merge/YAML/JSON/private-key checks, Gitleaks, and Semgrep for local commits.
- [ ] Before public signup, verify Supabase Auth email confirmation, redirect allowlists, SMTP delivery limits, rate limits, and CAPTCHA settings in the project dashboard.
- [ ] Before launch, verify the owner policies against two separate accounts and an anonymous client. Do not rely on the Proxy redirect as the only authorization check.
- [ ] Configure production HTTPS, environment secrets, database backups, restore tests, deployment logs, and edge rate limits in the selected hosting platform.
- [ ] Run dependency audits and keep the lockfile updated as part of each release.

## Learning and implementation sequence

### 1. Identity, requests, and application security

- [ ] Rate Limiting
- [ ] Reverse Proxies
- [ ] API Gateways
- [ ] Secrets Management
- [ ] IAM
- [ ] OAuth
- [ ] JWT Rotation
- [ ] TLS
- [ ] Encryption at Rest
- [ ] Encryption in Transit
- [ ] WAF
- [ ] DDoS Protection
- [ ] CORS
- [ ] CSRF
- [ ] SQL Injection
- [ ] XSS
- [ ] SSRF
- [ ] API Versioning
- [ ] Semantic Versioning

### 2. Request reliability and asynchronous work

- [x] Caching (the upstream public price feed is cached for one hour; account data is not shared-cached)
- [x] Timeouts (the upstream market-price requests have bounded timeouts)
- [ ] Retries
- [ ] Exponential Backoff
- [ ] Circuit Breakers
- [ ] Idempotency
- [ ] Message Queues
- [ ] Pub/Sub
- [ ] Event-Driven Architecture
- [ ] Distributed Transactions
- [ ] Saga Pattern
- [ ] Dead Letter Queues
- [ ] Cron Jobs
- [ ] Webhooks
- [ ] WebSockets
- [ ] Long Polling
- [ ] Server-Sent Events
- [ ] Backpressure

### 3. Database correctness and growth

- [ ] Database Migrations
- [ ] Schema Versioning
- [ ] Database Indexing
- [ ] Query Optimization
- [ ] N+1 Queries
- [ ] Connection Pooling
- [ ] Read Replicas
- [ ] Sharding
- [ ] Partitioning
- [ ] Replication
- [ ] Leader Election
- [ ] CAP Theorem
- [ ] Eventual Consistency
- [ ] Optimistic Locking
- [ ] Pessimistic Locking
- [ ] Distributed Locks
- [ ] Race Conditions
- [ ] Deadlocks
- [ ] Backups
- [ ] Disaster Recovery
- [ ] Failover
- [ ] Multi-Region Deployments

### 4. Delivery and infrastructure

- [x] CI checks (lint, types, dependency audit, build, Gitleaks, Semgrep)
- [ ] CD / deployment automation
- [ ] Docker
- [ ] Kubernetes
- [ ] Service Discovery
- [ ] Load Balancing
- [ ] Autoscaling
- [ ] Horizontal Scaling
- [ ] Vertical Scaling
- [ ] CDN
- [ ] Edge Caching
- [ ] Cache Invalidation
- [ ] Feature Flags
- [ ] Blue-Green Deployments
- [ ] Canary Releases
- [ ] Rolling Deployments
- [ ] Rollbacks
- [ ] Health Checks
- [ ] Liveness & Readiness Probes
- [ ] Infrastructure as Code
- [ ] Terraform
- [ ] Helm Charts
- [ ] Build Caching
- [ ] Cold Starts
- [ ] Serverless Limits
- [ ] Dependency Hell
- [ ] Cost Optimization

### 5. Operations and observability

- [ ] Monitoring
- [ ] Logging
- [ ] Distributed Tracing
- [ ] Metrics
- [ ] Alerting
- [ ] SLOs
- [ ] SLIs
- [ ] Error Budgets
- [ ] Observability
- [ ] Production Incidents
- [ ] On-call
- [ ] Postmortems
- [ ] Chaos Engineering
- [ ] Memory Leaks
- [ ] Garbage Collection
- [ ] Thread Safety

### 6. Networking and performance fundamentals

- [ ] Latency
- [ ] Throughput
- [ ] P99 Latency
- [ ] Tail Latency
- [ ] Network Partitions
- [ ] Clock Skew
- [ ] DNS
- [ ] TCP vs UDP
- [ ] HTTP/2 & HTTP/3
- [ ] gRPC

## Suggested checkpoints

### Before a public production launch

1. Apply and test the Supabase migration. Verify row isolation for multiple users and backfill ownership for existing data.
2. Configure production auth URLs, email confirmation, SMTP, Supabase Auth rate limits, and CAPTCHA where signup abuse is a concern.
3. Configure HTTPS, server-side environment secrets, host-level rate limits, and request logs in the deployment platform.
4. Test backup restoration, database migration rollback planning, and the account recovery path.
5. Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, and a dependency audit in CI.

### When traffic or workloads justify it

Add queues, workers, replicas, pooling, more detailed indexing, distributed tracing, and autoscaling when measured load or background work creates a concrete need. Introduce Kubernetes, service discovery, sharding, multi-region failover, and distributed transactions only after simpler options and operational costs have been evaluated.

## References

- [Next.js Content Security Policy guide](https://nextjs.org/docs/app/guides/content-security-policy)
- [Next.js December 2026 Security Release](https://nextjs.org/blog/december-2026-security-release)
- [Supabase Row Level Security guide](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)
- [Supabase CAPTCHA protection](https://supabase.com/docs/guides/auth/auth-captcha)
