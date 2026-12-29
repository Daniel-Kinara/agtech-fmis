export function safeNextPath(value: unknown, fallback = "/dashboard") {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback
  }

  try {
    const destination = new URL(value, "https://smartfarm.invalid")
    const isDashboardPath = destination.pathname === "/dashboard" || destination.pathname.startsWith("/dashboard/")
    if (destination.origin === "https://smartfarm.invalid" && isDashboardPath) {
      return `${destination.pathname}${destination.search}${destination.hash}`
    }
  } catch {
    return fallback
  }

  return fallback
}
