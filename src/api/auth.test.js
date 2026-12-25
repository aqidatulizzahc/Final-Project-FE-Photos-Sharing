import { beforeEach, describe, expect, it, vi } from "vitest"
import { apiClient, normalizeApiError } from "@/api/client"
import { loginUser, registerUser } from "@/api/auth"
import { getMe, mapPrivateUser, mapPublicUser } from "@/api/user"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    apiClient: {
      post: vi.fn(),
      get: vi.fn(),
    },
  }
})

describe("auth and user API mappers", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("adds mkn_ prefix once and sends empty profilePictureUrl on register", async () => {
    apiClient.post.mockResolvedValue({ data: { message: "User Created" } })

    await registerUser({
      name: " Budi ",
      username: "budi_01",
      email: "budi@example.com",
      password: "password123",
      passwordRepeat: "password123",
      phoneNumber: "08123456789",
    })

    expect(apiClient.post).toHaveBeenCalledWith("/register", {
      name: "Budi",
      username: "mkn_budi_01",
      email: "budi@example.com",
      password: "password123",
      passwordRepeat: "password123",
      profilePictureUrl: "",
      phoneNumber: "08123456789",
      bio: "",
      website: "",
    })

    await registerUser({
      name: "Ani",
      username: "mkn_ani",
      email: "ani@example.com",
      password: "password123",
      passwordRepeat: "password123",
      phoneNumber: "08123456780",
    })

    expect(apiClient.post).toHaveBeenLastCalledWith(
      "/register",
      expect.objectContaining({ username: "mkn_ani" })
    )
  })

  it("rejects login response without token", async () => {
    apiClient.post.mockResolvedValue({ data: { status: "OK" } })
    await expect(
      loginUser({ email: "budi@example.com", password: "password123" })
    ).rejects.toMatchObject({ code: "INVALID_LOGIN_RESPONSE" })
  })

  it("strips prefix and omits email/phone in mapPublicUser", () => {
    const mapped = mapPublicUser({
      id: "u1",
      username: "mkn_sari",
      name: "Sari",
      email: "secret@example.com",
      phoneNumber: "08129999999",
      bio: "Suka bakso",
    })
    expect(mapped.username).toBe("sari")
    expect("email" in mapped).toBe(false)
    expect("phoneNumber" in mapped).toBe(false)
  })

  it("strips prefix and keeps own email/phone in mapPrivateUser", () => {
    const mapped = mapPrivateUser({
      id: "u1",
      username: "mkn_sari",
      name: "Sari",
      email: "sari@example.com",
      phoneNumber: "08129999999",
    })
    expect(mapped.username).toBe("sari")
    expect(mapped.email).toBe("sari@example.com")
    expect(mapped.phoneNumber).toBe("08129999999")
  })

  it("rejects accounts without mkn_ prefix in getMe", async () => {
    apiClient.get.mockResolvedValue({
      data: { data: { id: "u2", username: "MKN_budi" } },
    })
    await expect(getMe()).resolves.toEqual({ user: null, isAllowed: false })

    apiClient.get.mockResolvedValue({
      data: { data: { id: "u3", username: "budi" } },
    })
    await expect(getMe()).resolves.toEqual({ user: null, isAllowed: false })
  })

  it("normalizes validation, 409-in-404, and 502 HTML errors", () => {
    const valErr = normalizeApiError({
      response: {
        status: 400,
        data: {
          code: "400",
          errors: [{ field: "email", message: "Email invalid" }],
        },
      },
    })
    expect(valErr.fieldErrors).toEqual({ email: "Email invalid" })
    expect(valErr.message).toBe("Email invalid")

    const conflictErr = normalizeApiError({
      response: {
        status: 404,
        data: { code: "409", message: "Email already taken" },
      },
    })
    expect(conflictErr.status).toBe(404)
    expect(conflictErr.code).toBe("409")

    const gatewayErr = normalizeApiError({
      response: { status: 502, data: "<html>502</html>" },
    })
    expect(gatewayErr.message).toBe("Server sedang sibuk. Coba lagi beberapa saat.")
  })
})
