import { Link, Outlet, useLocation } from "react-router"
import { BottomNav } from "@/components/layout/BottomNav"
import { Sidebar } from "@/components/layout/Sidebar"
import { Logo } from "@/components/shared/Logo"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { cn } from "@/lib/utils"

function isWideRoute(pathname) {
  return (
    pathname.startsWith("/explore") ||
    pathname.startsWith("/post/") ||
    pathname.startsWith("/profile") ||
    pathname.startsWith("/users/")
  )
}

function shouldHideBottomNav(pathname) {
  return pathname.startsWith("/post/") || pathname.startsWith("/stories/")
}

export function AppShell({ children, onLogout, wide, hideBottomNav }) {
  const { pathname } = useLocation()
  const { logout, isLoggingOut } = useAuth()
  const useWide = wide ?? isWideRoute(pathname)
  const skipBottomNav = hideBottomNav ?? shouldHideBottomNav(pathname)

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <Sidebar
        onLogout={onLogout ?? logout}
        logoutDisabled={isLoggingOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur lg:hidden">
          <div className="mx-auto flex h-14 max-w-[600px] items-center px-4">
            <Link
              to="/"
              aria-label="Mo Makan Apss Home"
              className="inline-flex min-h-11 items-center rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <Logo compact />
            </Link>
          </div>
        </header>

        <main
          className={cn(
            "mx-auto w-full flex-1 px-4 py-4 sm:py-6 lg:px-8",
            skipBottomNav ? "pb-6" : "pb-28 lg:pb-8",
            useWide ? "max-w-[600px] lg:max-w-[960px]" : "max-w-[600px]"
          )}
        >
          {children ?? <Outlet />}
        </main>
      </div>

      {skipBottomNav ? null : <BottomNav />}
    </div>
  )
}
