import { apiClient } from "@/api/client"
import { getSafeUrl } from "@/lib/safeUrl"
import { validateImageFile } from "@/lib/validators"

export async function uploadImage(file) {
  const validationError = validateImageFile(file)
  if (validationError) {
    const err = new Error(validationError)
    err.name = "ValidationError"
    err.code = "INVALID_FILE"
    throw err
  }

  const formData = new FormData()
  formData.append("image", file)

  const { data } = await apiClient.post("/upload-image", formData)
  const safeUrl = getSafeUrl(data?.url)
  if (!safeUrl) {
    const err = new Error("URL foto hasil unggahan tidak valid.")
    err.name = "ApiError"
    err.isApiError = true
    err.status = 500
    err.code = "INVALID_UPLOAD_RESPONSE"
    err.fieldErrors = {}
    throw err
  }

  return { url: safeUrl }
}
