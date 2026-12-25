import { Link, NavLink } from "react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { Logout01Icon } from "@hugeicons/core-free-icons"
import { NAV_ITEMS } from "@/components/layout/navItems"
import { Logo } from "@/components/shared/Logo"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function Sidebar({ onLogout, logoutDisabled = false, className }) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-border bg-card px-4 py-6 lg:flex",
        className
      )}
    >
      <Link
        to="/"
        aria-label="Mo Makan Apss Home"
        className="mb-8 inline-flex min-h-11 items-center rounded-control px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        <Logo compact />
      </Link>

      <nav aria-label="Navigasi utama" className="flex flex-1 flex-col gap-1.5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex min-h-11 items-center gap-3 rounded-control px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                isActive
                  ? "bg-accent-bright/10 text-accent-bright"
                  : "text-foreground hover:bg-muted"
              )
            }
          >
            <HugeiconsIcon icon={item.icon} size={22} strokeWidth={2} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <Button
        type="button"
        variant="ghost"
        onClick={onLogout}
        disabled={logoutDisabled || !onLogout}
        className="mt-4 w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
      >
        <HugeiconsIcon icon={Logout01Icon} size={22} strokeWidth={2} />
        <span>Logout</span>
      </Button>
    </aside>
  )
}
