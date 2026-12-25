import { useState } from "react"
import { Link, useLocation } from "react-router"
import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon } from "@hugeicons/core-free-icons"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { LoadMore } from "@/components/shared/LoadMore"
import { UserAvatar } from "@/components/shared/UserAvatar"
import { Button } from "@/components/ui/button"
import { buttonVariants } from "@/components/ui/buttonVariants"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { useUserPosts } from "@/features/profile/hooks/useUserPosts"

function ProfileGridTile({ post }) {
  const [imageFailed, setImageFailed] = useState(false)
  const altText = post.caption || `Foto dari ${post.user?.username || "pengguna"}`

  return (
    <Link
      to={`/post/${post.id}`}
      className="group relative block aspect-square overflow-hidden rounded-control bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
          <HugeiconsIcon icon={Image01Icon} size={24} strokeWidth={1.5} />
          <span className="text-[11px] font-medium">Foto</span>
        </div>
      )}
    </Link>
  )
}

export default function ProfilePage() {
  const location = useLocation()
  const { user, logout, isLoggingOut } = useAuth()
  const {
    posts,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useUserPosts(user?.id)

  const notice = location.state?.notice

  return (
    <div className="space-y-4">
      <h1 className="text-xl leading-7 font-bold tracking-tight text-foreground">
        Profil
      </h1>

      {notice ? (
        <div
          role="status"
          className="rounded-control border border-border bg-secondary px-3.5 py-2.5 text-sm font-medium text-foreground"
        >
          {notice}
        </div>
      ) : null}

      <section className="flex flex-col items-center gap-4 rounded-card border border-border bg-card p-6 text-center shadow-card sm:flex-row sm:text-left">
        <UserAvatar
          src={user?.profilePictureUrl}
          username={user?.username}
          name={user?.name}
          size="lg"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate text-lg font-bold text-foreground">
            {user?.name || user?.username}
          </p>
          <p className="truncate text-sm font-medium text-muted-foreground">
            @{user?.username}
          </p>
          {user?.bio ? (
            <p className="pt-1 text-sm text-foreground">{user.bio}</p>
          ) : null}
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={logout}
          disabled={isLoggingOut}
          className="lg:hidden"
        >
          {isLoggingOut ? "Keluar..." : "Logout"}
        </Button>
      </section>

      <section aria-label="Postingan saya" className="space-y-4">
        {isPending ? (
          <div className="grid grid-cols-3 gap-1 lg:grid-cols-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="aspect-square w-full rounded-control" />
            ))}
          </div>
        ) : null}

        {isError ? (
          <ErrorState
            message={error?.message || "Data gagal dimuat."}
            onRetry={() => refetch()}
          />
        ) : null}

        {!isPending && !isError && posts.length === 0 && !hasNextPage ? (
          <EmptyState
            title="Belum ada foto makanan."
            action={
              <Link to="/create" className={buttonVariants()}>
                Buat post
              </Link>
            }
          />
        ) : null}

        {!isPending && !isError && posts.length === 0 && hasNextPage ? (
          <EmptyState
            title="Belum ditemukan foto di halaman ini."
            action={
              <LoadMore
                onClick={() => fetchNextPage()}
                loading={isFetchingNextPage}
                className="py-0"
              />
            }
          />
        ) : null}

        {!isPending && !isError && posts.length > 0 ? (
          <>
            <div className="grid grid-cols-3 gap-1 lg:grid-cols-4">
              {posts.map((post) => (
                <ProfileGridTile key={post.id} post={post} />
              ))}
            </div>
            {hasNextPage ? (
              <LoadMore
                onClick={() => fetchNextPage()}
                loading={isFetchingNextPage}
              />
            ) : null}
          </>
        ) : null}
      </section>
    </div>
  )
}
