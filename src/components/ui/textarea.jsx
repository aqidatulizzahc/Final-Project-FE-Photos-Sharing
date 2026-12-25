import { cn } from "@/lib/utils"

function Textarea({ className, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      data-slot="textarea"
      className={cn(
        "flex min-h-[88px] w-full resize-y rounded-control border border-input bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-primary aria-invalid:ring-2 aria-invalid:ring-primary/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
