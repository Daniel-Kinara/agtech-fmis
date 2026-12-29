import { AuthPageShell } from "@/components/auth-page-shell"
import { safeNextPath } from "@/lib/auth-redirect"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; verification?: string | string[] }>
}) {
  const query = await searchParams
  return (
    <AuthPageShell
      mode="login"
      nextPath={safeNextPath(query.next)}
      verificationFailed={query.verification === "failed"}
    />
  )
}
