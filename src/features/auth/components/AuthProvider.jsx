import { useCallback, useEffect, useMemo, useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { loginUser, logoutUser } from "@/api/auth"
import { setUnauthorizedHandler } from "@/api/client"
import { getMe } from "@/api/user"
import { AuthContext } from "@/features/auth/hooks/authContext"
import { getToken, removeToken, setToken } from "@/lib/storage"

const DISALLOWED_ACCOUNT_MESSAGE =
  "Akun ini tidak bisa dipakai di Mo Makan Apss"
const SESSION_EXPIRED_MESSAGE =
  "Sesi Anda telah berakhir. Silakan login kembali."

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [token, setTokenState] = useState(() => getToken())
  const [notice, setNotice] = useState(null)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: ({ signal }) => getMe({ signal }),
    enabled: Boolean(token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  const isDisallowed = Boolean(token && meQuery.data && !meQuery.data.isAllowed)

  useEffect(() => {
    setUnauthorizedHandler(() => {
      removeToken()
      setTokenState(null)
      queryClient.clear()
      setNotice(SESSION_EXPIRED_MESSAGE)
    })

    return () => {
      setUnauthorizedHandler(null)
    }
  }, [queryClient])

  useEffect(() => {
    if (isDisallowed) {
      removeToken()
    }
  }, [isDisallowed])

  const clearAuthNotice = useCallback(() => {
    setNotice(null)
    if (isDisallowed) {
      setTokenState(null)
      queryClient.removeQueries({ queryKey: ["me"] })
    }
  }, [isDisallowed, queryClient])

  const login = useCallback(
    async ({ email, password }) => {
      setNotice(null)
      const { token: nextToken } = await loginUser({ email, password })
      setToken(nextToken)

      try {
        const result = await getMe()
        if (!result.isAllowed) {
          removeToken()
          setTokenState(null)
          queryClient.clear()
          const err = new Error(DISALLOWED_ACCOUNT_MESSAGE)
          err.name = "AuthError"
          err.code = "PREFIX_REJECTED"
          throw err
        }

        queryClient.setQueryData(["me"], result)
        setTokenState(nextToken)
        return result.user
      } catch (error) {
        removeToken()
        setTokenState(null)
        throw error
      }
    },
    [queryClient]
  )

  const logout = useCallback(async () => {
    setIsLoggingOut(true)
    try {
      await logoutUser()
    } catch {
      // Sesi lokal tetap wajib dihapus meski request server gagal (F-03)
    } finally {
      removeToken()
      setTokenState(null)
      queryClient.clear()
      setNotice(null)
      setIsLoggingOut(false)
    }
  }, [queryClient])

  const retrySession = useCallback(() => {
    meQuery.refetch()
  }, [meQuery])

  const user = meQuery.data?.isAllowed ? meQuery.data.user : null
  const isCheckingSession = Boolean(token) && meQuery.isPending
  const sessionError =
    Boolean(token) && meQuery.isError && meQuery.error?.status !== 401
      ? meQuery.error
      : null
  const authNotice = isDisallowed ? DISALLOWED_ACCOUNT_MESSAGE : notice

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(token && user),
      isLoading: isCheckingSession,
      sessionError,
      authNotice,
      isLoggingOut,
      clearAuthNotice,
      login,
      logout,
      retrySession,
    }),
    [
      user,
      token,
      isCheckingSession,
      sessionError,
      authNotice,
      isLoggingOut,
      clearAuthNotice,
      login,
      logout,
      retrySession,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
