import { describe, expect, it } from "vitest"
import { getSafeUrl, isSafeUrl } from "@/lib/safeUrl"

describe("safeUrl helpers", () => {
  it("accepts http and https URLs", () => {
    expect(getSafeUrl("https://example.com/foto.jpg")).toBe(
      "https://example.com/foto.jpg"
    )
    expect(getSafeUrl("  http://example.org  ")).toBe("http://example.org/")
    expect(isSafeUrl("https://example.com")).toBe(true)
  })

  it("rejects dangerous, relative, empty, or malformed URLs", () => {
    expect(getSafeUrl("javascript:alert(1)")).toBeNull()
    expect(getSafeUrl("data:text/html,<script>alert(1)</script>")).toBeNull()
    expect(getSafeUrl("vbscript:msgbox(1)")).toBeNull()
    expect(getSafeUrl("/relative/path")).toBeNull()
    expect(getSafeUrl("example.com")).toBeNull()
    expect(getSafeUrl("")).toBeNull()
    expect(getSafeUrl("   ")).toBeNull()
    expect(getSafeUrl(null)).toBeNull()
    expect(isSafeUrl("javascript:alert(1)")).toBe(false)
  })
})
