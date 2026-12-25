import { beforeEach, describe, expect, it, vi } from "vitest"
import { apiClient } from "@/api/client"
import {
  createPost,
  deletePost,
  getExplorePosts,
  getFollowingPosts,
  getPostById,
  mapPost,
  updatePost,
} from "@/api/post"

vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    apiClient: {
      get: vi.fn(),
      post: vi.fn(),
      delete: vi.fn(),
    },
  }
})

describe("post API layer", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("maps post, strips prefixes, hides email/phone, and sanitizes imageUrl", () => {
    const mapped = mapPost({
      id: "p1",
      userId: "u1",
      imageUrl: "https://example.com/food.jpg",
      caption: "mkn_Nasi goreng spesial",
      isLike: true,
      totalLikes: 4,
      user: {
        id: "u1",
        username: "mkn_budi",
        email: "hidden@example.com",
        phoneNumber: "0812000",
        profilePictureUrl: "javascript:alert(1)",
      },
      comments: [
        { id: "c1", comment: "Mantap!", user: { id: "u2", username: "mkn_ani", email: "a@b.c" } },
        { id: "c2", comment: "Spam", user: { id: "u3", username: "outsider" } },
        { id: "c3", comment: "Case", user: { id: "u4", username: "MKN_ani" } },
      ],
    })

    expect(mapped.caption).toBe("Nasi goreng spesial")
    expect(mapped.user.username).toBe("budi")
    expect("email" in mapped.user).toBe(false)
    expect("phoneNumber" in mapped.user).toBe(false)
    expect(mapped.comments).toHaveLength(1)
    expect(mapped.comments[0].user.username).toBe("ani")
    expect("email" in mapped.comments[0].user).toBe(false)
  })

  it("maps empty prefixed caption mkn_ to empty string and rejects unsafe imageUrl", () => {
    const mapped = mapPost({
      id: "p2",
      imageUrl: "javascript:alert(1)",
      caption: "mkn_",
      user: { id: "u1", username: "mkn_budi" },
    })

    expect(mapped.caption).toBe("")
    expect(mapped.imageUrl).toBeNull()
  })

  it("filters unprefixed posts and stops after max 5 requests using totalPages metadata", async () => {
    apiClient.get.mockImplementation(async (_url, { params }) => ({
      data: {
        data: {
          currentPage: params.page,
          totalPages: 10,
          totalItems: 200,
          posts: [
            {
              id: `ok-${params.page}`,
              caption: "mkn_soto",
              imageUrl: "https://example.com/soto.jpg",
              user: { id: "u1", username: "mkn_chef" },
            },
            {
              id: `bad-${params.page}`,
              caption: "tanpa prefiks",
              imageUrl: "https://example.com/x.jpg",
              user: { id: "u2", username: "chef" },
            },
          ],
        },
      },
    }))

    const result = await getExplorePosts({ startPage: 1 })
    expect(apiClient.get).toHaveBeenCalledTimes(5)
    expect(result.requests).toBe(5)
    expect(result.items).toHaveLength(5)
    expect(result.items[0].caption).toBe("soto")
    expect(result.items[0].user.username).toBe("chef")
    expect(result.nextPage).toBe(6)
  })

  it("uses following-post endpoint and computes hasMore from currentPage < totalPages", async () => {
    apiClient.get.mockResolvedValueOnce({
      data: {
        data: {
          currentPage: 1,
          totalPages: 1,
          totalItems: 1,
          posts: [
            {
              id: "fp1",
              caption: "mkn_bakso",
              imageUrl: "https://example.com/bakso.jpg",
              user: { id: "u2", username: "mkn_sari" },
            },
          ],
        },
      },
    })

    const result = await getFollowingPosts({ startPage: 1 })
    expect(apiClient.get).toHaveBeenCalledWith("/following-post", {
      params: { size: 20, page: 1 },
      signal: undefined,
    })
    expect(result.items).toHaveLength(1)
    expect(result.nextPage).toBeUndefined()
  })

  it("returns notFound for unprefixed post (BR-05), 404, and backend null-post 500", async () => {
    apiClient.get.mockResolvedValueOnce({
      data: {
        data: {
          id: "p-bad",
          caption: "no prefix",
          user: { id: "u1", username: "mkn_chef" },
        },
      },
    })
    await expect(getPostById("p-bad")).resolves.toEqual({
      post: null,
      notFound: true,
    })

    apiClient.get.mockRejectedValueOnce({ status: 404 })
    await expect(getPostById("missing")).resolves.toEqual({
      post: null,
      notFound: true,
    })

    apiClient.get.mockRejectedValueOnce({
      status: 500,
      rawErrors: "Cannot read properties of null (reading 'id')",
    })
    await expect(getPostById("null-500")).resolves.toEqual({
      post: null,
      notFound: true,
    })

    const realError = Object.assign(new Error("Server down"), { status: 500 })
    apiClient.get.mockRejectedValueOnce(realError)
    await expect(getPostById("err")).rejects.toThrow("Server down")
  })

  it("adds mkn_ prefix once (BR-02/BR-03) on createPost and updatePost, and deletes post", async () => {
    apiClient.post.mockResolvedValue({ data: { message: "OK" } })
    apiClient.delete.mockResolvedValue({ data: { message: "Post Deleted" } })

    await createPost({ imageUrl: "https://example.com/a.jpg", caption: "" })
    expect(apiClient.post).toHaveBeenLastCalledWith("/create-post", {
      imageUrl: "https://example.com/a.jpg",
      caption: "mkn_",
    })

    await updatePost("p1", {
      imageUrl: "https://example.com/a.jpg",
      caption: "mkn_Rendang",
    })
    expect(apiClient.post).toHaveBeenLastCalledWith("/update-post/p1", {
      imageUrl: "https://example.com/a.jpg",
      caption: "mkn_Rendang",
    })

    await updatePost("p1", {
      imageUrl: "https://example.com/a.jpg",
      caption: "Rendang",
    })
    expect(apiClient.post).toHaveBeenLastCalledWith("/update-post/p1", {
      imageUrl: "https://example.com/a.jpg",
      caption: "mkn_Rendang",
    })

    await expect(
      createPost({ imageUrl: "javascript:alert(1)", caption: "bad" })
    ).rejects.toMatchObject({ code: "INVALID_IMAGE_URL" })

    await deletePost("p1")
    expect(apiClient.delete).toHaveBeenCalledWith("/delete-post/p1")
  })
})
