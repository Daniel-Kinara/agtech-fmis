import { NextResponse, type NextRequest } from "next/server"
import { safeNextPath } from "@/lib/auth-redirect"
import { createSupabaseServerClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const nextPath = safeNextPath(request.nextUrl.searchParams.get("next"))
  const supabase = await createSupabaseServerClient()

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, request.url))
    }
  }

  const loginUrl = new URL("/login", request.url)
  loginUrl.searchParams.set("verification", "failed")
  return NextResponse.redirect(loginUrl)
}
