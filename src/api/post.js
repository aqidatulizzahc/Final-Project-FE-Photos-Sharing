import { apiClient } from "@/api/client"
import { mapPublicUser } from "@/api/user"
import { CAPTION_PREFIX, PAGE_SIZE } from "@/config/constants"
import { collectFilteredPages } from "@/lib/collectPages"
import { isVisibleComment, isVisiblePost } from "@/lib/filters"
import { addPrefix, stripPrefix } from "@/lib/prefix"
import { getSafeUrl } from "@/lib/safeUrl"

export function mapComment(raw) {
  if (!raw || typeof raw !== "object") return null
  return {
    id: raw.id,
    comment: raw.comment ?? "",
    user: mapPublicUser(raw.user),
    createdAt: raw.createdAt ?? null,
  }
}

export function mapPost(raw) {
  if (!raw || typeof raw !== "object") return null
  const post = {
    id: raw.id,
    userId: raw.userId ?? raw.user?.id ?? "",
    imageUrl: getSafeUrl(raw.imageUrl),
    caption: stripPrefix(raw.caption, CAPTION_PREFIX),
    isLike: Boolean(raw.isLike),
    totalLikes: Number(raw.totalLikes ?? 0),
    user: mapPublicUser(raw.user),
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
  }

  if (Array.isArray(raw.comments)) {
    post.comments = raw.comments.filter(isVisibleComment).map(mapComment)
  }

  return post
}

function createPostPageFetcher(endpoint) {
  return async ({ page, size, signal }) => {
    const { data } = await apiClient.get(endpoint, {
      params: { size, page },
      signal,
    })

    const payload = data?.data || {}
    const rawPosts = Array.isArray(payload.posts) ? payload.posts : []
    const currentPage = Number(payload.currentPage ?? page)
    const totalPages = Number(payload.totalPages ?? currentPage)

    return {
      items: rawPosts,
      hasMore: currentPage < totalPages,
      currentPage,
      totalPages,
      totalItems: Number(payload.totalItems ?? rawPosts.length),
    }
  }
}

async function collectPosts(endpoint, { startPage = 1, size = PAGE_SIZE, signal } = {}) {
  const result = await collectFilteredPages({
    fetchPage: createPostPageFetcher(endpoint),
    isVisible: isVisiblePost,
    startPage,
    size,
    signal,
  })

  return {
    items: result.items.map(mapPost),
    nextPage: result.nextPage,
    requests: result.requests,
  }
}

export function getExplorePosts(options) {
  return collectPosts("/explore-post", options)
}

export function getFollowingPosts(options) {
  return collectPosts("/following-post", options)
}

export function getUserPosts(userId, options) {
  return collectPosts(`/users-post/${userId}`, options)
}

export async function getPostById(postId, { signal } = {}) {
  if (!postId) {
    return { post: null, notFound: true }
  }

  try {
    const { data } = await apiClient.get(`/post/${postId}`, { signal })
    const rawPost = data?.data
    if (!rawPost || !isVisiblePost(rawPost)) {
      return { post: null, notFound: true }
    }
    return { post: mapPost(rawPost), notFound: false }
  } catch (error) {
    if (
      error?.status === 404 ||
      (error?.status === 500 &&
        typeof error?.rawErrors === "string" &&
        error.rawErrors.includes("reading 'id'"))
    ) {
      return { post: null, notFound: true }
    }
    throw error
  }
}

function assertSafeImageUrl(imageUrl) {
  const safeUrl = getSafeUrl(imageUrl)
  if (!safeUrl) {
    const err = new Error("URL foto tidak valid.")
    err.name = "ValidationError"
    err.code = "INVALID_IMAGE_URL"
    throw err
  }
  return safeUrl
}

export async function createPost({ imageUrl, caption = "" }) {
  const safeImageUrl = assertSafeImageUrl(imageUrl)
  const payload = {
    imageUrl: safeImageUrl,
    caption: addPrefix(caption.trim(), CAPTION_PREFIX),
  }
  const { data } = await apiClient.post("/create-post", payload)
  return { message: data?.message || "Post Created" }
}

export async function updatePost(postId, { imageUrl, caption = "" }) {
  const safeImageUrl = assertSafeImageUrl(imageUrl)
  const payload = {
    imageUrl: safeImageUrl,
    caption: addPrefix(caption.trim(), CAPTION_PREFIX),
  }
  const { data } = await apiClient.post(`/update-post/${postId}`, payload)
  return { message: data?.message || "Post Updated" }
}

export async function deletePost(postId) {
  const { data } = await apiClient.delete(`/delete-post/${postId}`)
  return { message: data?.message || "Post Deleted" }
}
