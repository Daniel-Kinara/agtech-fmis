# SmartFarm production-readiness audit

## Summary

SmartFarm has a useful MVP foundation. It has account-owned farm tables, Supabase email/password authentication, an authenticated dashboard route gate, basic crop, livestock, soil, harvest, mixed-farming and market-price screens, and CI checks. It is not ready to handle sensitive production data at scale or money-moving marketplace transactions yet.

This review covers the checked-out source and configuration. It does not verify the live Supabase project, whether migrations have been applied, the production hosting configuration, email delivery, or a deployed website. The local `.env.local` was not read for values. It is ignored by Git and is not tracked.

## Highest-priority findings

### P0 before production data or public signup

1. **Fix environment-file onboarding and secret protection.** `README.md` tells developers to copy `.env.example`, but that file is absent. `.gitignore` ignores `.env*.local` only. Other files such as `.env`, `.env.production`, and `.env.development` can be committed accidentally. Add a placeholder-only example, ignore all real environment files, and explicitly allow the example file. The app reads `NEXT_PUBLIC_SUPABASE_ANON_KEY`, so keep the template aligned with that variable or deliberately migrate the app to Supabase's publishable-key name.

2. **Verify the database state before relying on RLS.** The migrations are present, but the repository cannot prove they ran in the intended Supabase project. The first migration drops every existing policy on `profiles` and the listed farm tables before replacing them. Review that against the live project, back up first, and confirm existing rows have correct `owner_id` values. Null-owned rows will be hidden by RLS. Add pgTAP coverage for anonymous access, two separate users, updates, deletes, and marketplace visibility. Supabase recommends testing RLS policies with database tests.

3. **Enforce linked-record integrity in PostgreSQL.** Farm rows have `owner_id` policies, which is a good boundary. However, `crop_activities.field_id`, `soil_health.field_id`, `harvests.field_id`, and `treatments.animal_id` have no foreign keys in the migration. A direct authenticated API request can write a reference to another user's record even though the referenced record itself remains hidden. Add foreign keys and same-owner relationship checks, preferably using composite constraints or narrowly scoped database functions. Add `CHECK` constraints for positive quantities and prices, valid dates/statuses, and bounded measurements. Browser validation can be bypassed.

4. **Finish account lifecycle and abuse controls.** Signup, password login, email callback, and logout exist. There is no password-reset/change flow, email-change flow, profile/settings page, account deletion, or recovery-code experience. The proxy verifies that claims exist but does not explicitly require an email-verification claim. Confirm Supabase email confirmation is enabled and make the app's access policy explicit. Add CAPTCHA to signup and password reset when exposed publicly, and review Supabase Auth rate limits and SMTP. Supabase supports CAPTCHA and MFA, but both require app flows and project settings.

### P1 before marketplace or financial decisions

5. **Make listing creation atomic and server-validated.** `services/marketplace.ts` updates the livestock/crop row and inserts a marketplace listing as separate browser requests. The steps can partially fail or race, and the service trusts client-provided listing name and quantity. There is no active-listing uniqueness rule or state machine. A `sold` asset can pass the current `market_status !== "listed"` check. Move this workflow to one database transaction/RPC or server endpoint, derive asset details from the owned record, enforce an allowed state transition, and add a uniqueness constraint for active listings.

6. **Add commerce before advertising checkout.** Marketplace browsing and livestock listing creation exist. There is no order table, buyer/seller contact, seller onboarding, checkout, payment status, fulfillment, refund, dispute, or seller listing-management flow. `services/stripe.ts` is empty and there is no Stripe SDK. Decide whether payments mean marketplace purchases, SmartFarm subscriptions, or both. They require separate billing and order models.

7. **Do not make production money decisions from current analytics.** The Financial Overview sums crop-activity costs and counts harvests and livestock. It explicitly does not calculate revenue or profit. There is no income/expense ledger, sale record, livestock cost, inventory valuation, budget-vs-actual view, or farm-level accounting report. Keep the current page labelled as a partial records summary until these inputs are modeled.

## Service-by-service status

| Service | Present in the repo | Important missing pieces |
| --- | --- | --- |
| Account | Email/password signup and login, callback, logout | Recovery, profile/settings, explicit verified-email policy, MFA, account deletion/export, bot protection |
| Fields and crops | Add/list/delete fields, activity history, crop status updates | Edit field details, crop seasons and rotations, plan-versus-actual, broader activity data, reliable harvest linkage, photos/maps, offline entry |
| Soil health | Add, list and delete basic pH/moisture/NPK readings | Lab/provider, units and sampling metadata, attachments, edit flow, interpretation provenance, field ownership relationship constraints |
| Harvest | Log, list and delete quantities by crop/field/date | Quality/grade, losses, storage/inventory, price and sales records, duplicate/consistency controls |
| Livestock | Add/list/delete animals and record/delete treatments | Edit profiles, animal lifecycle and ownership transfer, vaccinations, feed, breeding, production, withdrawal periods, treatment costs and attachments |
| Mixed farming | Log fodder/manure quantities and total them | Source/destination are partly free-text, transfers do not change inventory or costs, units are inconsistent, no edit/delete ledger workflow |
| Market prices | Cached WFP/HDX Kenya observations with date/source disclosure | Feed is historical and can lag offers. It is not a live quote or a guaranteed price. Add freshness/coverage monitoring and more sources only when their licenses and reliability are clear |
| Marketplace | Owner can list livestock and authenticated users can browse active listings | No seller contact/identity, listing management, moderation/reporting, transaction or payment flow. Listing reads also expose all columns allowed by the table grant, including owner IDs, to authenticated users. Consider a safe public listing view |
| Financial overview | Crop-cost total, harvest count, livestock count | No income/expense ledger, revenue, profit, balance sheet, invoices or audit trail |
| Reporting | Client-generated PDF for mixed-farm field and livestock inventory | No complete, filtered exports, financial reports, audit-ready history, or background report jobs |

There are also two specific implementation mismatches. The crop timeline's `Harvest` activity updates the field and writes a `crop_activities` row, but does not create a `harvests` row. `CropIntelligenceCard` expects `planted_at` and `duration`, neither of which exists in the current migration schema, and the card is not used by a route.

## Architecture and security gaps

- Most farm reads and writes are issued directly from client components through Supabase. RLS is therefore a critical security boundary and must be tested. Complex multi-step workflows need a transactional server/database boundary. Next.js recommends a centralized server-only data access layer and DTOs for new apps, with Proxy checks used as an optimistic route gate rather than the sole authorization control.
- The migration gives each record a single-user owner. It does not model a farm workspace, multiple farms, staff, advisors, contractors, invitations, or role permissions. Decide the account model before team sharing or marketplace seller operations are added.
- There are no generated Supabase database types, pgTAP tests, unit tests, component tests, or end-to-end tests. Several components use `any`, `select("*")`, and display raw PostgREST error messages. Narrow selects, typed DTOs, normalized user-facing errors, and testable data functions would improve reliability and reduce accidental disclosure as the schema grows.
- Most list views load every matching record without pagination or server-side aggregation. This will become slower and can silently produce incomplete totals when provider/API row caps are reached. Add cursor pagination and database aggregates before farms accumulate long histories.
- Accessibility has not been tested. Some icon-only delete buttons have no accessible name, and field rows rely on pointer clicks without keyboard activation. Add semantic controls, accessible action names, keyboard tests, and automated WCAG checks. Reduced-motion styling is present, which is a good baseline.
- `next.config.ts` sets useful security headers, but the CSP permits `unsafe-inline` scripts. A nonce-based policy would provide stronger XSS defense, with a deliberate Next.js rendering and cache design. Recheck the policy whenever analytics, maps, payment SDKs, remote images, or support widgets are introduced.
- The public market-price route has host validation, caching, timeouts, and generic errors. It has no explicit request throttling or upstream response-size limit. Add CDN/app rate limits and bounded download parsing before treating it as an abuse-resistant public API.
- No `supabase/config.toml` or `supabase/tests` exists, so migrations and policy tests are not reproducibly run in CI. The GitHub workflows run lint, TypeScript, dependency audit, build, Gitleaks and Semgrep, but no tests, deployment, smoke checks, runtime monitoring, or alerts.
- No privacy, terms, support/contact, data export, or data-retention pages are present. Decide retention, consent, account deletion, backups, and restore responsibilities before onboarding real farms. Verify the Supabase plan's backup coverage and perform a restore test.

## Payment direction for a Kenya-focused marketplace

For KES purchases, evaluate a Kenya-enabled provider and the intended payout model before choosing an SDK. Paystack documents M-Pesa STK Push and split payments for Kenya. Safaricom Daraja also supports M-Pesa merchant flows. Confirm business eligibility, seller onboarding, settlement timing, refunds, disputes, fees, and whether the chosen split/payout route fits this marketplace before building around it.

Payment implementation should keep provider secrets server-side. Create orders with immutable price snapshots and explicit states, initialize payment server-side, verify provider status on the server, authenticate webhook signatures, deduplicate webhook events, and make fulfillment idempotent. A browser success redirect must never mark an order paid. Keep marketplace payments separate from SmartFarm subscription billing.

## Product references

The published Agworld feature set emphasizes crop plans, scheduled field activities, team/contractor collaboration, historical records, offline capture, and budget-versus-actual analysis. Farmbrite emphasizes linked crop and livestock records, treatments, yield tracking, financial management, and reports. These are useful workflow benchmarks for SmartFarm's intended product, not a requirement to reproduce every competitor feature. SmartFarm currently covers foundational record entry and summaries, with planning, collaboration, reliable finance, offline field work, and transactions still to build.

## Recommended order of work

1. Fix env sample/ignore rules, verify Supabase migration state, review policy replacements, backfill owners, and add RLS tests.
2. Add database constraints and same-owner foreign-key integrity, then make field activity/harvest/listing operations transactional.
3. Complete account recovery and profile settings, explicit verification rules, and signup abuse controls.
4. Choose the farm/team tenancy model and introduce typed server-side data functions for sensitive and multi-step operations.
5. Finish record edit/history flows, connect harvest records to crop activities, and add a real farm financial ledger.
6. Decide whether marketplace is a lead-generation directory or a transaction marketplace. If it handles transactions, add seller onboarding, orders, payment verification, webhook idempotency, fulfillment, refunds and support before enabling checkout.
7. Add automated unit, database/RLS, accessibility and browser tests, then production monitoring, backup/restore drills and deployment smoke tests.

## References

- [Next.js authentication and authorization](https://nextjs.org/docs/app/guides/authentication)
- [Next.js data security](https://nextjs.org/docs/app/guides/data-security)
- [Supabase row-level security and policy testing](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase CAPTCHA](https://supabase.com/docs/guides/auth/auth-captcha)
- [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa)
- [Supabase backups](https://supabase.com/docs/guides/platform/backups)
- [OWASP Top 10 2025](https://owasp.org/projects/top-ten)
- [Agworld planning](https://www.agworld.com/products/planning/)
- [Agworld activity management](https://www.agworld.com/products/activity-management/)
- [Farmbrite crop management](https://www.farmbrite.com/crops)
- [Farmbrite financial tracking](https://www.farmbrite.com/features/financial-tracking-and-reporting)
- [Paystack Kenya M-Pesa](https://paystack.com/docs/v2/ke/payments/channels/mpesa)
- [Paystack split payments](https://paystack.com/docs/v2/ke/payments/split-payments)
- [Paystack webhooks](https://paystack.com/docs/payments/webhooks/)
- [Safaricom Daraja M-Pesa Express](https://developer.safaricom.co.ke/apis/MpesaExpressSimulate)
