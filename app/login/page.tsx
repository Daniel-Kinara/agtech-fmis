import { AuthPageShell } from "@/components/auth-page-shell"
import { safeNextPath } from "@/lib/auth-redirect"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; reason?: string | string[]; registered?: string | string[]; confirmation?: string | string[] }>
}) {
  const query = await searchParams
  return (
    <AuthPageShell
      mode="login"
      nextPath={safeNextPath(query.next)}
      sessionExpired={query.reason === "idle"}
      accountCreated={query.registered === "1"}
      confirmationEnabled={query.confirmation === "enabled"}
    />
  )
}
