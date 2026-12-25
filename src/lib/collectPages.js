import { MAX_REQUESTS, MIN_VISIBLE, PAGE_SIZE } from "@/config/constants"

export async function collectFilteredPages({
  fetchPage,
  isVisible,
  startPage = 1,
  size = PAGE_SIZE,
  minItems = MIN_VISIBLE,
  maxRequests = MAX_REQUESTS,
  signal,
}) {
  const items = []
  let page = startPage
  let hasMore = true
  let requests = 0

  while (hasMore && requests < maxRequests && items.length < minItems) {
    const result = await fetchPage({ page, size, signal })
    const rawItems = Array.isArray(result?.items) ? result.items : []
    items.push(...rawItems.filter(isVisible))
    hasMore = Boolean(result?.hasMore)
    page += 1
    requests += 1
  }

  return {
    items,
    nextPage: hasMore ? page : undefined,
    requests,
  }
}

export function dedupeById(items) {
  const seen = new Set()
  const result = []

  for (const item of items) {
    if (!item || item.id == null) continue
    if (seen.has(item.id)) continue
    seen.add(item.id)
    result.push(item)
  }

  return result
}
