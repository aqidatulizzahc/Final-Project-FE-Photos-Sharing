import { NavLink } from "react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { NAV_ITEMS } from "@/components/layout/navItems"
import { cn } from "@/lib/utils"

export function BottomNav({ className }) {
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+12px)] lg:hidden",
        className
      )}
    >
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto mx-auto flex max-w-[600px] items-center justify-around rounded-card border border-border bg-card/95 p-1.5 shadow-card backdrop-blur"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex min-h-11 min-w-16 flex-col items-center justify-center gap-0.5 rounded-avatar px-2 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                isActive
                  ? "text-accent-bright"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            <HugeiconsIcon icon={item.icon} size={22} strokeWidth={2} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
