import { AuthPageShell } from "@/components/auth-page-shell"
import { safeNextPath } from "@/lib/auth-redirect"

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const query = await searchParams
  return <AuthPageShell mode="signup" nextPath={safeNextPath(query.next)} />
}
