import { HugeiconsIcon } from "@hugeicons/react"
import { Restaurant01Icon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

export function Logo({ className, compact = false }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 text-foreground select-none",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-avatar bg-primary text-primary-foreground shadow-card"
      >
        <HugeiconsIcon icon={Restaurant01Icon} size={20} strokeWidth={2} />
      </span>
      <span
        className={cn(
          "font-bold tracking-tight text-foreground",
          compact ? "text-base" : "text-lg"
        )}
      >
        Mo Makan Apss
      </span>
    </span>
  )
}
