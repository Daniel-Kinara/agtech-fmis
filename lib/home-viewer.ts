import type { User } from "@supabase/supabase-js"

export type HomeViewer = {
  name: string
  contact: string
  initials: string
}

export function toHomeViewer(user: Pick<User, "email" | "phone" | "user_metadata">): HomeViewer {
  const metadataName = user.user_metadata?.full_name
  const contact = user.email || user.phone || ""
  const name = typeof metadataName === "string" && metadataName.trim()
    ? metadataName.trim()
    : contact.split("@")[0] || "Farm account"
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "SF"

  return { name, contact, initials }
}
