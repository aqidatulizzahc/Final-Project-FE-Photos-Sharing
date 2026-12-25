import { apiClient } from "@/api/client"
import { USERNAME_PREFIX } from "@/config/constants"
import { addPrefix } from "@/lib/prefix"

export async function registerUser({
  name,
  username,
  email,
  password,
  passwordRepeat,
  phoneNumber,
  bio = "",
  website = "",
}) {
  const payload = {
    name: name.trim(),
    username: addPrefix(username.trim(), USERNAME_PREFIX),
    email: email.trim(),
    password,
    passwordRepeat,
    profilePictureUrl: "",
    phoneNumber: phoneNumber.trim(),
    bio: bio.trim(),
    website: website.trim(),
  }

  const { data } = await apiClient.post("/register", payload)
  return { message: data?.message || "User Created" }
}

export async function loginUser({ email, password }) {
  const { data } = await apiClient.post("/login", {
    email: email.trim(),
    password,
  })

  if (!data?.token || typeof data.token !== "string") {
    const err = new Error("Respons login tidak valid.")
    err.name = "ApiError"
    err.isApiError = true
    err.status = 500
    err.code = "INVALID_LOGIN_RESPONSE"
    err.fieldErrors = {}
    throw err
  }

  return { token: data.token }
}

export async function logoutUser() {
  const { data } = await apiClient.get("/logout")
  return { message: data?.message || "Logout successful" }
}
