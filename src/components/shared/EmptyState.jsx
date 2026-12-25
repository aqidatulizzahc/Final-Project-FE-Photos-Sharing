import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

export function EmptyState({
  icon = Image01Icon,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-border bg-card px-6 py-10 text-center shadow-card",
        className
      )}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="mb-4 inline-flex size-12 items-center justify-center rounded-avatar bg-muted text-muted-foreground"
        >
          <HugeiconsIcon icon={icon} size={24} strokeWidth={1.75} />
        </div>
      ) : null}
      {title ? (
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
      ) : null}
      {description ? (
        <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
