import axios from "axios"
import { getToken, removeToken } from "@/lib/storage"

const PUBLIC_PATHS = ["/login", "/register"]

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "")

export const apiClient = axios.create({
  baseURL: rawBaseUrl ? `${rawBaseUrl}/api/v1` : "/api/v1",
  headers: {
    apiKey: import.meta.env.VITE_API_KEY || "",
  },
})

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === "function" ? handler : null
}

function isPublicRequest(config) {
  const url = config?.url || ""
  return PUBLIC_PATHS.some((path) => url === path || url.startsWith(`${path}?`))
}

export function normalizeApiError(error) {
  if (error?.isApiError) return error

  const response = error?.response
  const status = response?.status ?? 0
  const data = response?.data

  let code = status ? String(status) : "NETWORK_ERROR"
  let message = "Data gagal dimuat."
  const fieldErrors = {}

  if (!response) {
    message = "Tidak dapat terhubung ke server. Periksa koneksi Anda."
  } else if (status >= 502 || typeof data === "string") {
    message = "Server sedang sibuk. Coba lagi beberapa saat."
  } else if (data && typeof data === "object") {
    if (typeof data.code === "string" || typeof data.code === "number") {
      code = String(data.code)
    }

    if (Array.isArray(data.errors)) {
      for (const item of data.errors) {
        if (item?.field && item?.message && !fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message
        }
      }
      if (data.errors[0]?.message) {
        message = data.errors[0].message
      }
    }

    if (typeof data.message === "string" && data.message.trim()) {
      message = data.message.trim()
    }
  } else if (status === 401) {
    message = "Sesi Anda telah berakhir. Silakan login kembali."
  } else if (status === 404) {
    message = "Konten tidak ditemukan."
  }

  const normalized = new Error(message)
  normalized.name = "ApiError"
  normalized.isApiError = true
  normalized.status = status
  normalized.code = code
  normalized.fieldErrors = fieldErrors
  if (typeof data?.errors === "string") {
    normalized.rawErrors = data.errors
  }
  return normalized
}

apiClient.interceptors.request.use((config) => {
  if (!isPublicRequest(config)) {
    const token = getToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const headers = error?.config?.headers
    const hadAuthHeader = Boolean(
      headers?.get?.("Authorization") ||
        headers?.get?.("authorization") ||
        headers?.Authorization ||
        headers?.authorization
    )
    const status = error?.response?.status

    if (status === 401 && hadAuthHeader && !isPublicRequest(error?.config)) {
      removeToken()
      if (unauthorizedHandler) {
        unauthorizedHandler()
      }
    }

    return Promise.reject(normalizeApiError(error))
  }
)
