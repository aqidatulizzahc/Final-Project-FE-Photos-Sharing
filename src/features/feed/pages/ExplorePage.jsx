import { Link } from "react-router"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { LoadMore } from "@/components/shared/LoadMore"
import { buttonVariants } from "@/components/ui/buttonVariants"
import { ExploreGridSkeleton } from "@/features/feed/components/ExploreGridSkeleton"
import { ExploreTile } from "@/features/feed/components/ExploreTile"
import { useExplorePosts } from "@/features/feed/hooks/usePostFeeds"

export default function ExplorePage() {
  const {
    posts,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useExplorePosts()

  return (
    <div className="space-y-4">
      <h1 className="text-xl leading-7 font-bold tracking-tight text-foreground">
        Explore
      </h1>

      {isPending ? <ExploreGridSkeleton /> : null}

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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {posts.map((post) => (
              <ExploreTile key={post.id} post={post} />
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
    </div>
  )
}
