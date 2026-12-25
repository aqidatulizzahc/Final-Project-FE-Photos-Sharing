import { useState } from "react"
import { Link } from "react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  BubbleChatIcon,
  FavouriteIcon,
  Image01Icon,
} from "@hugeicons/core-free-icons"
import { UserAvatar } from "@/components/shared/UserAvatar"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { PostOwnerMenu } from "@/features/post/components/PostOwnerMenu"
import { formatRelativeTime } from "@/lib/formatDate"
import { cn } from "@/lib/utils"

function getProfilePath(ownerId, currentUserId) {
  if (!ownerId) return "/profile"
  return ownerId === currentUserId ? "/profile" : `/users/${ownerId}`
}

export function PostCard({ post, headerAction }) {
  const { user: currentUser } = useAuth()
  const [expanded, setExpanded] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  const username = post.user?.username || "pengguna"
  const isOwner = Boolean(currentUser?.id && post.user?.id === currentUser.id)
  const profilePath = getProfilePath(post.user?.id, currentUser?.id)
  const postPath = `/post/${post.id}`
  const timestamp = formatRelativeTime(post.createdAt)
  const altText = post.caption || `Foto dari ${username}`
  const hasLongCaption =
    post.caption.length > 100 || post.caption.includes("\n")

  return (
    <article className="rounded-card border border-border bg-card p-3 shadow-card sm:p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <Link
          to={profilePath}
          className="flex min-h-11 min-w-0 items-center gap-3 rounded-control pr-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <UserAvatar
            src={post.user?.profilePictureUrl}
            username={username}
            size="md"
            ring
          />
          <div className="min-w-0">
            <p className="truncate text-base leading-6 font-semibold text-foreground">
              {username}
            </p>
            {timestamp ? (
              <p className="text-xs font-medium text-muted-foreground">
                {timestamp}
              </p>
            ) : null}
          </div>
        </Link>
        {headerAction ?? (isOwner ? <PostOwnerMenu post={post} /> : null)}
      </div>

      <Link
        to={postPath}
        aria-label={`Lihat detail foto dari ${username}`}
        className="block overflow-hidden rounded-photo bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        {post.imageUrl && !imageFailed ? (
          <img
            src={post.imageUrl}
            alt={altText}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <HugeiconsIcon icon={Image01Icon} size={32} strokeWidth={1.5} />
            <span className="text-xs font-medium">Foto tidak tersedia</span>
          </div>
        )}
      </Link>

      <div className="mt-2 flex items-center gap-2">
        <span
          className={cn(
            "inline-flex min-h-11 items-center gap-1.5 rounded-control px-2 text-sm font-medium",
            post.isLike ? "text-accent-bright" : "text-foreground"
          )}
          aria-label={`${post.totalLikes} suka`}
        >
          <HugeiconsIcon
            icon={FavouriteIcon}
            size={22}
            strokeWidth={1.85}
            fill={post.isLike ? "currentColor" : "none"}
          />
          <span>{post.totalLikes}</span>
        </span>

        <Link
          to={postPath}
          aria-label={`Lihat komentar foto dari ${username}`}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-control px-2 text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <HugeiconsIcon icon={BubbleChatIcon} size={22} strokeWidth={1.85} />
        </Link>
      </div>

      {post.caption ? (
        <div className="mt-1 px-2">
          <p
            className={cn(
              "text-sm leading-[21px] whitespace-pre-line text-foreground",
              !expanded && hasLongCaption && "line-clamp-2"
            )}
          >
            <Link
              to={profilePath}
              className="mr-1.5 font-semibold hover:underline"
            >
              {username}
            </Link>
            {post.caption}
          </p>
          {hasLongCaption ? (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-1 min-h-8 text-xs font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:underline"
            >
              {expanded ? "Ringkas" : "Selengkapnya"}
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}
