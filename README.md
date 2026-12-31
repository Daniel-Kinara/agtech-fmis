# SmartFarm FMIS

SmartFarm is a farm management workspace for field activity, crops, livestock, harvests, mixed-farming records, marketplace listings, and financial reviews. The public home page explains the services; farm records and dashboard routes require a verified account.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the values from your Supabase project.
4. Apply the SQL migration in `supabase/migrations/20261229000100_auth_and_farm_data_rls.sql` to the project database.
5. In Supabase Auth URL Configuration, set the local Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the allowed redirect URLs. The callback receives a `next` query parameter after signup. Add `https://your-domain.com/auth/callback` when deploying.
6. Enable email confirmations in Supabase Auth and configure a custom SMTP provider under **Authentication → SMTP Settings**. Supabase's default mail service is restricted to project team addresses and is not suitable for delivering confirmations to ordinary users. Use the provider's SMTP host, port, username, password, sender address, and sender name in the Supabase dashboard; do not put SMTP credentials in `NEXT_PUBLIC_` variables.
7. For email-code signup, update the Supabase **Confirm signup** email template as shown below. Email-link signup and email-code signup share this template, so the conditional selects the matching message. Keep the standard confirmation link in the `else` branch. See the [Supabase email template guide](https://supabase.com/docs/guides/auth/auth-email-templates).
8. To enable SMS signup, enable phone authentication and configure an SMS provider in Supabase Auth. Provider credentials belong in Supabase's dashboard settings, not in `NEXT_PUBLIC_` variables. Set delivery limits and abuse protection for the expected traffic. See the [Supabase phone login guide](https://supabase.com/docs/guides/auth/phone-login).
9. Start the app with `npm run dev` and open `http://localhost:3000`.

Use this template body for the Supabase **Confirm signup** email. The `verification_method` user metadata is set by signup and selects the message type.

```html
<h2>Confirm your SmartFarm account</h2>
{{ if eq .Data.verification_method "email-code" }}
  <p>Enter this one-time code in SmartFarm:</p>
  <p style="font-size: 28px; font-weight: bold; letter-spacing: 8px">{{ .Token }}</p>
{{ else }}
  <p><a href="{{ .ConfirmationURL }}">Confirm your email address</a></p>
{{ end }}
```

SMS signup requires a phone number in international format. Kenyan local numbers beginning with `07` or `01` are converted to `+254` by the app. The password remains the sign-in credential for all three methods, and SMS users can log in with their phone number and password.

Supabase Auth stores credentials and verification state in `auth.users`. The migration creates an app profile row on signup, adds account ownership to farm tables, and enables row-level security. New farm rows are assigned to the signed-in user automatically. Existing farm rows keep a null owner until you assign them to the correct account; they remain hidden by RLS until that ownership is backfilled.

The browser and server use cookie-backed Supabase clients. Next.js `proxy.ts` verifies claims and refreshes the session before dashboard routes. **Log out** ends only the current browser session. **Sign out other sessions** revokes the user's other refresh tokens while leaving the current session active. Other devices can keep using their current access token until it expires, then they cannot refresh. Supabase manages token refresh and revocation, and farm data in the active UI is cleared when the browser receives a signed-out event. The database policies remain responsible for protecting each account's records.

The app signs out a browser after 30 minutes without user activity and sets its auth cookie lifetime to the same 30-minute window. For server-enforced limits across devices, also set the JWT expiration, time-boxed session lifetime, and inactivity timeout in Supabase under **Authentication → Sessions**. Time-boxed and inactivity controls depend on the Supabase plan. See the [Supabase session guide](https://supabase.com/docs/guides/auth/sessions) for the current behavior and plan details.

## Market price source

The market price workspace reads Kenya market observations published by the World Food Programme through the [Humanitarian Data Exchange](https://data.humdata.org/dataset/wfp-food-prices-for-kenya). The server route discovers the current CSV resource from HDX and caches it for one hour, so no additional API key or environment variable is needed. The workspace shows the latest reported row for each market, commodity, unit, and price type from the last 24 months. WFP observations are generally monthly and can lag current offers, so check each row's date before relying on it.

## Security roadmap

The staged security and scaling checklist is tracked in [docs/security-and-scale-roadmap.md](docs/security-and-scale-roadmap.md). The deeper product and production review is in [docs/production-readiness-audit.md](docs/production-readiness-audit.md). Apply each SQL migration to the intended Supabase project and verify its policies before treating the corresponding database protections as active.

GitHub Actions runs lint, type-checking, a dependency audit, and a production build for pushes and pull requests. The security workflow scans the full Git history for committed secrets, runs the local pre-commit checks and Semgrep, and repeats on a weekly schedule. Dependabot opens weekly update pull requests for npm packages and GitHub Actions. These workflows do not deploy the app.

## Local security checks

Install Python 3.9 or newer, Go, and `pre-commit`. The Gitleaks pre-commit hook uses Go to install its pinned scanner on first run. Then install the Git hook and check the current tracked files:

```sh
python -m pip install --user pre-commit
python -m pre_commit install
python -m pre_commit run --all-files
```

After setup, Gitleaks and Semgrep run on files in each commit. The first run needs network access to install the pinned hooks and download Semgrep's public rules. No Semgrep account or token is required.

## Project commands

- `npm run dev` starts the development server.
- `npm run build` creates a production build.
- `npm run start` runs the production build.
- `npm run lint` checks the source with ESLint.
- `npm run audit` checks installed dependencies against the npm advisory database. Run it in CI or another environment with registry access.
- `npx tsc --noEmit` checks TypeScript types.
