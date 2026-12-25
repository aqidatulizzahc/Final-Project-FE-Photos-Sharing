import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function LoadMore({
  onClick,
  loading = false,
  label = "Muat lebih banyak",
  description,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-6 text-center",
        className
      )}
    >
      {description ? (
        <p className="text-sm text-muted-foreground">{description}</p>
      ) : null}
      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        disabled={loading}
      >
        {loading ? "Memuat..." : label}
      </Button>
    </div>
  )
}
