import { describe, expect, it } from "vitest"
import { addPrefix, hasPrefix, stripPrefix } from "@/lib/prefix"

describe("prefix helpers", () => {
  it("detects exact case-sensitive prefix", () => {
    expect(hasPrefix("mkn_budi", "mkn_")).toBe(true)
    expect(hasPrefix("MKN_budi", "mkn_")).toBe(false)
    expect(hasPrefix("Mkn_budi", "mkn_")).toBe(false)
    expect(hasPrefix("budi", "mkn_")).toBe(false)
    expect(hasPrefix("", "mkn_")).toBe(false)
    expect(hasPrefix(null, "mkn_")).toBe(false)
    expect(hasPrefix(undefined, "mkn_")).toBe(false)
  })

  it("adds prefix without duplicating it and handles empty values", () => {
    expect(addPrefix("nasi goreng", "mkn_")).toBe("mkn_nasi goreng")
    expect(addPrefix("mkn_nasi goreng", "mkn_")).toBe("mkn_nasi goreng")
    expect(addPrefix("", "mkn_")).toBe("mkn_")
    expect(addPrefix(undefined, "mkn_")).toBe("mkn_")
    expect(addPrefix(null, "mkn_")).toBe("mkn_")
    expect(addPrefix("MKN_budi", "mkn_")).toBe("mkn_MKN_budi")
  })

  it("strips prefix only when present at the start", () => {
    expect(stripPrefix("mkn_sate", "mkn_")).toBe("sate")
    expect(stripPrefix("mkn_", "mkn_")).toBe("")
    expect(stripPrefix("MKN_sate", "mkn_")).toBe("MKN_sate")
    expect(stripPrefix("bakso mkn_enak", "mkn_")).toBe("bakso mkn_enak")
    expect(stripPrefix(null, "mkn_")).toBe("")
    expect(stripPrefix(undefined, "mkn_")).toBe("")
  })
})
