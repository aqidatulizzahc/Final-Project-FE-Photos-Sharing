import { cn } from "@/lib/utils"

function Label({ className, ...props }) {
  return (
    <label
      data-slot="label"
      className={cn(
        "inline-block text-sm font-medium text-foreground select-none",
        className
      )}
      {...props}
    />
  )
}

export { Label }
