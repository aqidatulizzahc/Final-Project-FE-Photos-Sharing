import { describe, expect, it } from "vitest"
import {
  getLoginErrorMessage,
  getRegisterErrorMessage,
} from "@/features/auth/hooks/authErrorMessage"

describe("auth error messages", () => {
  it("maps login errors cleanly without exposing mkn_", () => {
    expect(getLoginErrorMessage({ code: "PREFIX_REJECTED" })).toBe(
      "Akun ini tidak bisa dipakai di Mo Makan Apss"
    )
    expect(
      getLoginErrorMessage({ status: 404, message: "Wrong Password" })
    ).toBe("Email atau password salah.")
    expect(
      getLoginErrorMessage({ status: 401, message: "Unauthorized" })
    ).toBe("Email atau password salah.")
  })

  it("maps duplicate email/username registration errors", () => {
    expect(
      getRegisterErrorMessage({ code: "409", message: "Email already taken" })
    ).toContain("Email sudah terdaftar")
    expect(
      getRegisterErrorMessage({ code: "409", message: "Username already taken" })
    ).toContain("Username sudah digunakan")
  })
})
