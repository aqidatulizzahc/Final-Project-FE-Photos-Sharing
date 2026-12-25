import { Navigate, Outlet, useLocation } from "react-router"
import { ErrorState } from "@/components/shared/ErrorState"
import { Logo } from "@/components/shared/Logo"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/hooks/useAuth"

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading, sessionError, retrySession, logout } =
    useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main
        aria-busy="true"
        aria-label="Memeriksa sesi"
        className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background p-4"
      >
        <Logo />
        <p className="text-sm text-muted-foreground">Memuat akun Anda...</p>
      </main>
    )
  }

  if (sessionError) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-background p-4">
        <div className="w-full max-w-md space-y-4">
          <ErrorState
            message={sessionError.message || "Data gagal dimuat."}
            onRetry={retrySession}
          />
          <div className="text-center">
            <Button type="button" variant="ghost" onClick={logout}>
              Kembali ke Login
            </Button>
          </div>
        </div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children ?? <Outlet />
}
