import { Navigate, Outlet } from "react-router"
import { Logo } from "@/components/shared/Logo"
import { useAuth } from "@/features/auth/hooks/useAuth"

export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <main
        aria-busy="true"
        aria-label="Memeriksa sesi"
        className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background p-4"
      >
        <Logo />
        <p className="text-sm text-muted-foreground">Memuat...</p>
      </main>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return children ?? <Outlet />
}
