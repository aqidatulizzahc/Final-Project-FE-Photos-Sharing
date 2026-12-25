import { HugeiconsIcon } from "@hugeicons/react"
import { AlertCircleIcon, RefreshIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function ErrorState({
  message = "Data gagal dimuat.",
  onRetry,
  retryLabel = "Coba lagi",
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-border bg-card px-6 py-10 text-center shadow-card",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="mb-4 inline-flex size-12 items-center justify-center rounded-avatar bg-primary/10 text-primary"
      >
        <HugeiconsIcon icon={AlertCircleIcon} size={24} strokeWidth={1.75} />
      </div>
      <p className="text-sm font-medium text-foreground">{message}</p>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-5"
        >
          <HugeiconsIcon icon={RefreshIcon} size={18} strokeWidth={1.75} />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}
