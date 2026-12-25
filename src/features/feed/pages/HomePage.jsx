import { Link } from "react-router"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { LoadMore } from "@/components/shared/LoadMore"
import { buttonVariants } from "@/components/ui/buttonVariants"
import { PostCard } from "@/features/feed/components/PostCard"
import { PostCardSkeleton } from "@/features/feed/components/PostCardSkeleton"
import { useFollowingPosts } from "@/features/feed/hooks/usePostFeeds"

export default function HomePage() {
  const {
    posts,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useFollowingPosts()

  return (
    <div className="space-y-4">
      <h1 className="text-xl leading-7 font-bold tracking-tight text-foreground">
        Home
      </h1>

      {isPending ? (
        <div className="space-y-4">
          <PostCardSkeleton />
          <PostCardSkeleton />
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
          title="Belum ada foto. Ikuti akun lain di Explore."
          action={
            <Link to="/explore" className={buttonVariants()}>
              Buka Explore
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
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}

          {hasNextPage ? (
            <LoadMore
              onClick={() => fetchNextPage()}
              loading={isFetchingNextPage}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
