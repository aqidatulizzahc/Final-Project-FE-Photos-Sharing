import { apiClient } from "@/api/client"
import { USERNAME_PREFIX } from "@/config/constants"
import { isVisibleUser } from "@/lib/filters"
import { stripPrefix } from "@/lib/prefix"

export function mapPrivateUser(raw) {
  if (!raw || typeof raw !== "object") return null
  return {
    id: raw.id,
    username: stripPrefix(raw.username, USERNAME_PREFIX),
    name: raw.name ?? "",
    email: raw.email ?? "",
    profilePictureUrl: raw.profilePictureUrl ?? "",
    phoneNumber: raw.phoneNumber ?? "",
    bio: raw.bio ?? "",
    website: raw.website ?? "",
    totalFollowing: Number(raw.totalFollowing ?? 0),
    totalFollowers: Number(raw.totalFollowers ?? 0),
  }
}

export function mapPublicUser(raw) {
  if (!raw || typeof raw !== "object") return null
  return {
    id: raw.id,
    username: stripPrefix(raw.username, USERNAME_PREFIX),
    name: raw.name ?? "",
    profilePictureUrl: raw.profilePictureUrl ?? "",
    bio: raw.bio ?? "",
    website: raw.website ?? "",
    totalFollowing: Number(raw.totalFollowing ?? 0),
    totalFollowers: Number(raw.totalFollowers ?? 0),
  }
}

export async function getMe({ signal } = {}) {
  const { data } = await apiClient.get("/user", { signal })
  const rawUser = data?.data
  const isAllowed = isVisibleUser(rawUser)
  if (!isAllowed) {
    return { user: null, isAllowed: false }
  }
  return { user: mapPrivateUser(rawUser), isAllowed: true }
}
