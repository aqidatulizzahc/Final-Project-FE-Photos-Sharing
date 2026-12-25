import { TOKEN_STORAGE_KEY } from "@/config/constants"

function getLocalStorage() {
  if (typeof window === "undefined") return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function getToken() {
  const storage = getLocalStorage()
  if (!storage) return null
  try {
    return storage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  const storage = getLocalStorage()
  if (!storage || typeof token !== "string") return
  try {
    storage.setItem(TOKEN_STORAGE_KEY, token)
  } catch {
    // Abaikan error penyimpanan (mis. kuota penuh atau mode privat)
  }
}

export function removeToken() {
  const storage = getLocalStorage()
  if (!storage) return
  try {
    storage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Abaikan error penyimpanan
  }
}
