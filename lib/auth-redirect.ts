export function safeNextPath(value: unknown, fallback = "/dashboard") {
  if (
    typeof value === "string" &&
    value.startsWith("/dashboard") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return value
  }

  return fallback
}
