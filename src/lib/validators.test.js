import { describe, expect, it } from "vitest"
import {
  validateEmail,
  validateImageFile,
  validateName,
  validatePassword,
  validatePasswordRepeat,
  validatePhoneNumber,
  validateUsername,
  validateWebsite,
} from "@/lib/validators"

describe("validators", () => {
  it("validates required name", () => {
    expect(validateName("Budi Santoso")).toBeNull()
    expect(validateName("   ")).not.toBeNull()
    expect(validateName("")).not.toBeNull()
  })

  it("validates username length and allowed characters", () => {
    expect(validateUsername("chef_01.id")).toBeNull()
    expect(validateUsername("ab")).not.toBeNull()
    expect(validateUsername("a".repeat(21))).not.toBeNull()
    expect(validateUsername("Chef01")).not.toBeNull()
    expect(validateUsername("chef-01")).not.toBeNull()
    expect(validateUsername("")).not.toBeNull()
  })

  it("validates email, password, confirmation, and phone number", () => {
    expect(validateEmail("uji@example.com")).toBeNull()
    expect(validateEmail("bukan-email")).not.toBeNull()
    expect(validatePassword("12345678")).toBeNull()
    expect(validatePassword("1234567")).not.toBeNull()
    expect(validatePasswordRepeat("12345678", "12345678")).toBeNull()
    expect(validatePasswordRepeat("12345678", "87654321")).not.toBeNull()
    expect(validatePhoneNumber("08123456789")).toBeNull()
    expect(validatePhoneNumber("   ")).not.toBeNull()
  })

  it("validates optional website URL safely", () => {
    expect(validateWebsite("")).toBeNull()
    expect(validateWebsite("https://example.com")).toBeNull()
    expect(validateWebsite("javascript:alert(1)")).not.toBeNull()
    expect(validateWebsite("example.com")).not.toBeNull()
  })

  it("validates image file type and 5 MB limit", () => {
    expect(validateImageFile({ type: "image/jpeg", size: 1024 })).toBeNull()
    expect(validateImageFile({ type: "image/png", size: 1024 })).toBeNull()
    expect(validateImageFile({ type: "image/webp", size: 5 * 1024 * 1024 })).toBeNull()
    expect(validateImageFile({ type: "text/plain", size: 100 })).not.toBeNull()
    expect(validateImageFile({ type: "image/gif", size: 100 })).not.toBeNull()
    expect(validateImageFile({ type: "image/png", size: 0 })).not.toBeNull()
    expect(
      validateImageFile({ type: "image/jpeg", size: 5 * 1024 * 1024 + 1 })
    ).not.toBeNull()
    expect(validateImageFile(null)).not.toBeNull()
  })
})
