import { useContext } from "react"
import { AuthContext } from "@/features/auth/hooks/authContext"

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.")
  }
  return context
}
