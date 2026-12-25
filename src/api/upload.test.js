import { beforeEach, describe, expect, it, vi } from "vitest"
import { apiClient } from "@/api/client"
import { uploadImage } from "@/api/upload"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    apiClient: {
      post: vi.fn(),
    },
  }
})

describe("uploadImage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("rejects wrong MIME type or oversized files before calling backend", async () => {
    await expect(
      uploadImage({ type: "text/plain", size: 120 })
    ).rejects.toMatchObject({ code: "INVALID_FILE" })

    await expect(
      uploadImage({ type: "image/png", size: 5 * 1024 * 1024 + 1 })
    ).rejects.toMatchObject({ code: "INVALID_FILE" })

    expect(apiClient.post).not.toHaveBeenCalled()
  })

  it("uploads valid image via FormData field 'image' and validates returned URL", async () => {
    apiClient.post.mockResolvedValueOnce({
      data: { url: "https://example.com/images/foto.png" },
    })

    const file = new File(["abc"], "foto.png", { type: "image/png" })
    const result = await uploadImage(file)
    expect(result).toEqual({ url: "https://example.com/images/foto.png" })
    expect(apiClient.post).toHaveBeenCalledTimes(1)
    const [url, body] = apiClient.post.mock.calls[0]
    expect(url).toBe("/upload-image")
    expect(body).toBeInstanceOf(FormData)
    expect(body.get("image")).toBe(file)

    apiClient.post.mockResolvedValueOnce({
      data: { url: "javascript:alert(1)" },
    })
    await expect(uploadImage(file)).rejects.toMatchObject({
      code: "INVALID_UPLOAD_RESPONSE",
    })
  })
})
