import { describe, expect, it, vi } from "vitest"
import { collectFilteredPages, dedupeById } from "@/lib/collectPages"

describe("collectFilteredPages", () => {
  it("stops once minimum visible items are collected", async () => {
    const pages = {
      1: {
        items: [
          { id: 1, ok: true },
          { id: 2, ok: false },
          { id: 3, ok: true },
        ],
        hasMore: true,
      },
      2: {
        items: [
          { id: 4, ok: true },
          { id: 5, ok: true },
        ],
        hasMore: true,
      },
      3: {
        items: [{ id: 6, ok: true }],
        hasMore: false,
      },
    }

    const fetchPage = vi.fn(async ({ page }) => pages[page])
    const result = await collectFilteredPages({
      fetchPage,
      isVisible: (item) => item.ok,
      minItems: 3,
      maxRequests: 5,
    })

    expect(fetchPage).toHaveBeenCalledTimes(2)
    expect(result.items.map((x) => x.id)).toEqual([1, 3, 4, 5])
    expect(result.nextPage).toBe(3)
    expect(result.requests).toBe(2)
  })

  it("stops after reaching maxRequests even when minItems is not met", async () => {
    const fetchPage = vi.fn(async ({ page }) => ({
      items: [{ id: page, ok: page % 2 === 0 }],
      hasMore: true,
    }))

    const result = await collectFilteredPages({
      fetchPage,
      isVisible: (item) => item.ok,
      minItems: 10,
      maxRequests: 5,
    })

    expect(fetchPage).toHaveBeenCalledTimes(5)
    expect(result.items.map((x) => x.id)).toEqual([2, 4])
    expect(result.nextPage).toBe(6)
    expect(result.requests).toBe(5)
  })

  it("stops when server reports no more pages", async () => {
    const fetchPage = vi.fn(async () => ({
      items: [{ id: 1, ok: true }],
      hasMore: false,
    }))

    const result = await collectFilteredPages({
      fetchPage,
      isVisible: (item) => item.ok,
      minItems: 10,
      maxRequests: 5,
    })

    expect(fetchPage).toHaveBeenCalledTimes(1)
    expect(result.items).toHaveLength(1)
    expect(result.nextPage).toBeUndefined()
  })

  it("deduplicates items by id while preserving order", () => {
    const items = [
      { id: "a", v: 1 },
      { id: "b", v: 2 },
      { id: "a", v: 3 },
      null,
      { id: "c", v: 4 },
    ]
    expect(dedupeById(items)).toEqual([
      { id: "a", v: 1 },
      { id: "b", v: 2 },
      { id: "c", v: 4 },
    ])
  })
})
