const ALLOWED_PROTOCOLS = new Set(["http:", "https:"])

export function getSafeUrl(value) {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  if (!trimmed) return null

  try {
    const parsed = new URL(trimmed)
    return ALLOWED_PROTOCOLS.has(parsed.protocol) ? parsed.href : null
  } catch {
    return null
  }
}

export const isSafeUrl = (value) => Boolean(getSafeUrl(value))
