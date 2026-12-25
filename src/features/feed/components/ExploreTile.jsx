import { useState } from "react"
import { Link } from "react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon } from "@hugeicons/core-free-icons"
import { UserAvatar } from "@/components/shared/UserAvatar"

export function ExploreTile({ post }) {
  const [imageFailed, setImageFailed] = useState(false)
  const username = post.user?.username || "pengguna"
  const altText = post.caption || `Foto dari ${username}`

  return (
    <Link
      to={`/post/${post.id}`}
      className="group relative block aspect-square overflow-hidden rounded-photo bg-muted shadow-card outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {post.imageUrl && !imageFailed ? (
        <img
          src={post.imageUrl}
          alt={altText}
          loading="lazy"
          className="size-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
          <HugeiconsIcon icon={Image01Icon} size={28} strokeWidth={1.5} />
          <span className="text-xs font-medium">Foto</span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/65 via-black/25 to-transparent p-2.5 pt-8">
        <UserAvatar
          src={post.user?.profilePictureUrl}
          username={username}
          size="sm"
          className="size-6 rounded-lg text-[10px] ring-1 ring-white/40"
        />
        <span className="truncate text-xs font-semibold text-white">
          {username}
        </span>
      </div>
    </Link>
  )
}
