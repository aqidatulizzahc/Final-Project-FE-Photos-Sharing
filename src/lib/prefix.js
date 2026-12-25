export const hasPrefix = (value, prefix) =>
  typeof value === "string" && value.startsWith(prefix)

export const addPrefix = (value = "", prefix) => {
  const safeValue = typeof value === "string" ? value : ""
  return hasPrefix(safeValue, prefix) ? safeValue : `${prefix}${safeValue}`
}

export const stripPrefix = (value, prefix) => {
  if (hasPrefix(value, prefix)) {
    return value.slice(prefix.length)
  }
  return typeof value === "string" ? value : ""
}
