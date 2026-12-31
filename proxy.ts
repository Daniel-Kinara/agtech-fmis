import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { safeNextPath } from "@/lib/auth-redirect"
import { SESSION_COOKIE_MAX_AGE_SECONDS } from "@/lib/auth-session"

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    if (request.nextUrl.pathname.startsWith("/dashboard")) {
      return new NextResponse("Authentication is not configured for this deployment.", { status: 503 })
    }
    return NextResponse.next({ request })
  }

  let response = NextResponse.next({ request })
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookieOptions: {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: SESSION_COOKIE_MAX_AGE_SECONDS,
    },
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  const { data: verifiedClaims, error: claimsError } = await supabase.auth.getClaims()
  const isAuthenticated = !claimsError && Boolean(verifiedClaims?.claims)
  const pathname = request.nextUrl.pathname
  const isDashboard = pathname.startsWith("/dashboard")
  const isAuthPage = pathname === "/login" || pathname === "/signup"

  if (isDashboard && !isAuthenticated) {
    const redirectUrl = request.nextUrl.clone()
    redirectUrl.pathname = "/login"
    redirectUrl.search = ""
    redirectUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`)
    const redirectResponse = NextResponse.redirect(redirectUrl)
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie)
    })
    return redirectResponse
  }

  if (isAuthPage && isAuthenticated) {
    const redirectUrl = safeDashboardUrl(
      request.nextUrl.searchParams.get("next"),
      request.nextUrl.origin
    )
    const redirectResponse = NextResponse.redirect(redirectUrl)
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie)
    })
    return redirectResponse
  }

  return response
}

function safeDashboardUrl(value: string | null, origin: string) {
  if (value && value.startsWith("/dashboard") && !value.startsWith("//") && !value.includes("\\")) {
    return new URL(safeNextPath(value), origin)
  }
  return new URL("/dashboard", origin)
}

export const config = {
  matcher: ["/", "/dashboard/:path*", "/login", "/signup"],
}
