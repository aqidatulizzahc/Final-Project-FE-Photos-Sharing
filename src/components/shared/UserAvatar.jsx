import { useState } from "react"
import { getSafeUrl } from "@/lib/safeUrl"
import { cn } from "@/lib/utils"

const SIZE_CLASSES = {
  sm: "size-8 text-xs rounded-[10px]",
  md: "size-11 text-sm rounded-avatar",
  lg: "size-[88px] text-2xl rounded-[22px]",
}

export function UserAvatar({
  src,
  alt,
  username,
  name,
  size = "md",
  ring = false,
  className,
}) {
  const [failedSrc, setFailedSrc] = useState(null)
  const safeSrc = getSafeUrl(src)
  const showImage = Boolean(safeSrc) && failedSrc !== safeSrc

  const label = alt || name || username || "Pengguna"
  const initialSource = (name || username || "M").trim()
  const initial = initialSource.charAt(0).toUpperCase() || "M"

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden bg-muted font-semibold text-muted-foreground",
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        ring && "ring-2 ring-accent-bright ring-offset-2 ring-offset-background",
        className
      )}
    >
      {showImage ? (
        <img
          src={safeSrc}
          alt={label}
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailedSrc(safeSrc)}
        />
      ) : (
        <span aria-label={label} role="img">
          {initial}
        </span>
      )}
    </span>
  )
}
