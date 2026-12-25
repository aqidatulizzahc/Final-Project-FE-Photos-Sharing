import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft01Icon,
  BubbleChatIcon,
  FavouriteIcon,
  Image01Icon,
} from "@hugeicons/core-free-icons"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { UserAvatar } from "@/components/shared/UserAvatar"
import { buttonVariants } from "@/components/ui/buttonVariants"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { PostOwnerMenu } from "@/features/post/components/PostOwnerMenu"
import { usePostDetail } from "@/features/post/hooks/usePostDetail"
import { formatRelativeTime } from "@/lib/formatDate"
import { cn } from "@/lib/utils"

function PostDetailSkeleton() {
  return (
    <div className="grid overflow-hidden rounded-card border border-border bg-card shadow-card lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-avatar" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
        <div className="border-t border-border pt-4 space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-5/6" />
        </div>
      </div>
    </div>
  )
}

export default function PostDetailPage() {
  const { postId } = useParams()
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  const { data, isPending, isError, error, refetch } = usePostDetail(postId)
  const [failedImageUrl, setFailedImageUrl] = useState(null)
  const [statusMessage, setStatusMessage] = useState("")

  const post = data?.post
  const notFound = Boolean(data?.notFound)

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate("/")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Kembali"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-control bg-card text-foreground shadow-card transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={22} strokeWidth={2} />
        </button>
        <h1 className="text-xl leading-7 font-bold tracking-tight text-foreground">
          Detail post
        </h1>
      </div>

      {isPending ? <PostDetailSkeleton /> : null}

      {isError ? (
        <ErrorState
          message={error?.message || "Data gagal dimuat."}
          onRetry={() => refetch()}
        />
      ) : null}

      {!isPending && !isError && (notFound || !post) ? (
        <EmptyState
          title="Konten tidak ditemukan."
          action={
            <Link to="/" className={buttonVariants()}>
              Kembali ke Home
            </Link>
          }
        />
      ) : null}

      {statusMessage ? (
        <div
          role="status"
          className="rounded-control border border-border bg-secondary px-3.5 py-2.5 text-sm font-medium text-foreground"
        >
          {statusMessage}
        </div>
      ) : null}

      {!isPending && !isError && post ? (
        <PostDetailContent
          post={post}
          currentUserId={currentUser?.id}
          imageFailed={failedImageUrl === post.imageUrl}
          onImageError={() => setFailedImageUrl(post.imageUrl)}
          onDeleted={() => navigate("/profile", { replace: true })}
          onSaved={setStatusMessage}
        />
      ) : null}
    </div>
  )
}

function PostDetailContent({
  post,
  currentUserId,
  imageFailed,
  onImageError,
  onDeleted,
  onSaved,
}) {
  const username = post.user?.username || "pengguna"
  const isOwner = Boolean(currentUserId && post.user?.id === currentUserId)
  const profilePath =
    post.user?.id === currentUserId ? "/profile" : `/users/${post.user?.id}`
  const timestamp = formatRelativeTime(post.createdAt)
  const comments = post.comments || []
  const altText = post.caption || `Foto dari ${username}`

  return (
    <article className="grid overflow-hidden rounded-card border border-border bg-card shadow-card lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="bg-muted">
        {post.imageUrl && !imageFailed ? (
          <img
            src={post.imageUrl}
            alt={altText}
            className="aspect-[4/5] w-full object-cover lg:h-full lg:max-h-[720px]"
            onError={onImageError}
          />
        ) : (
          <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <HugeiconsIcon icon={Image01Icon} size={36} strokeWidth={1.5} />
            <span className="text-xs font-medium">Foto tidak tersedia</span>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between border-b border-border p-4">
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
          {isOwner ? (
            <PostOwnerMenu
              post={post}
              onDeleted={onDeleted}
              onSaved={onSaved}
            />
          ) : null}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 lg:max-h-[520px]">
          {post.caption ? (
            <p className="text-sm leading-[21px] whitespace-pre-line text-foreground">
              <Link
                to={profilePath}
                className="mr-1.5 font-semibold hover:underline"
              >
                {username}
              </Link>
              {post.caption}
            </p>
          ) : null}

          <div className="flex items-center gap-4 border-y border-border py-2">
            <span
              className={cn(
                "inline-flex min-h-10 items-center gap-1.5 text-sm font-medium",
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
            <span
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-foreground"
              aria-label={`${comments.length} komentar`}
            >
              <HugeiconsIcon
                icon={BubbleChatIcon}
                size={22}
                strokeWidth={1.85}
              />
              <span>{comments.length}</span>
            </span>
          </div>

          <section aria-label="Komentar" className="space-y-3">
            {comments.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Belum ada komentar. Jadi yang pertama.
              </p>
            ) : (
              <ul className="space-y-3">
                {comments.map((item) => {
                  const authorUsername = item.user?.username || "pengguna"
                  const authorPath =
                    item.user?.id === currentUserId
                      ? "/profile"
                      : `/users/${item.user?.id}`
                  return (
                    <li key={item.id} className="flex items-start gap-2.5">
                      <Link
                        to={authorPath}
                        className="shrink-0 rounded-avatar outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <UserAvatar
                          src={item.user?.profilePictureUrl}
                          username={authorUsername}
                          size="sm"
                        />
                      </Link>
                      <div className="min-w-0 flex-1 text-sm leading-[21px]">
                        <Link
                          to={authorPath}
                          className="mr-1.5 font-semibold text-foreground hover:underline"
                        >
                          {authorUsername}
                        </Link>
                        <span className="whitespace-pre-line text-foreground">
                          {item.comment}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </article>
  )
}
