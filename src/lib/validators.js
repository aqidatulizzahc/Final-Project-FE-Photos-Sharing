import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "@/config/constants"
import { isSafeUrl } from "@/lib/safeUrl"

const USERNAME_PATTERN = /^[a-z0-9_.]+$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateName(value) {
  const trimmed = typeof value === "string" ? value.trim() : ""
  if (!trimmed) return "Nama wajib diisi."
  return null
}

export function validateUsername(value) {
  const trimmed = typeof value === "string" ? value.trim() : ""
  if (!trimmed) return "Username wajib diisi."
  if (trimmed.length < USERNAME_MIN_LENGTH || trimmed.length > USERNAME_MAX_LENGTH) {
    return `Username harus ${USERNAME_MIN_LENGTH}–${USERNAME_MAX_LENGTH} karakter.`
  }
  if (!USERNAME_PATTERN.test(trimmed)) {
    return "Username hanya boleh huruf kecil, angka, titik, atau garis bawah."
  }
  return null
}

export function validateEmail(value) {
  const trimmed = typeof value === "string" ? value.trim() : ""
  if (!trimmed) return "Email wajib diisi."
  if (!EMAIL_PATTERN.test(trimmed)) return "Format email tidak valid."
  return null
}

export function validatePassword(value) {
  if (typeof value !== "string" || !value) return "Password wajib diisi."
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Password minimal ${PASSWORD_MIN_LENGTH} karakter.`
  }
  return null
}

export function validatePasswordRepeat(password, passwordRepeat) {
  if (!passwordRepeat) return "Konfirmasi password wajib diisi."
  if (password !== passwordRepeat) return "Password tidak sama."
  return null
}

export function validatePhoneNumber(value) {
  const trimmed = typeof value === "string" ? value.trim() : ""
  if (!trimmed) return "Nomor telepon wajib diisi."
  return null
}

export function validateWebsite(value) {
  const trimmed = typeof value === "string" ? value.trim() : ""
  if (!trimmed) return null
  if (!isSafeUrl(trimmed)) {
    return "Website harus diawali http:// atau https://."
  }
  return null
}

export function validateImageFile(file) {
  if (!file) return "Pilih file gambar terlebih dahulu."
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Format foto harus JPG, PNG, atau WebP."
  }
  if (file.size <= 0) {
    return "File gambar kosong."
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Ukuran foto maksimal 5 MB."
  }
  return null
}
