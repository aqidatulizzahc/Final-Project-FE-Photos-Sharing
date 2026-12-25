export function getLoginErrorMessage(error) {
  if (!error) return "Login gagal. Silakan coba lagi."
  if (error.code === "PREFIX_REJECTED") {
    return "Akun ini tidak bisa dipakai di Mo Makan Apss"
  }

  const rawMessage = (error.message || "").toLowerCase()
  if (
    error.status === 404 ||
    error.status === 401 ||
    rawMessage.includes("wrong password") ||
    rawMessage.includes("email not found") ||
    rawMessage.includes("not found") ||
    rawMessage.includes("invalid")
  ) {
    return "Email atau password salah."
  }

  return error.message || "Login gagal. Silakan coba lagi."
}

export function getRegisterErrorMessage(error) {
  if (!error) return "Pendaftaran gagal. Silakan coba lagi."

  const rawMessage = (error.message || "").toLowerCase()
  if (
    error.code === "409" ||
    rawMessage.includes("email already") ||
    rawMessage.includes("already taken")
  ) {
    if (rawMessage.includes("username")) {
      return "Username sudah digunakan. Pilih username lain."
    }
    return "Email sudah terdaftar. Silakan gunakan email lain atau login."
  }

  if (rawMessage.includes("username")) {
    return "Username tidak tersedia atau tidak valid."
  }

  return error.message || "Pendaftaran gagal. Silakan coba lagi."
}
