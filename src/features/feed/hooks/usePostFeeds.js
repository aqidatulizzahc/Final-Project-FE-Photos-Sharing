import { useMemo } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { getExplorePosts, getFollowingPosts } from "@/api/post"
import { dedupeById } from "@/lib/collectPages"

function usePaginatedPosts(queryKey, fetcher) {
  const query = useInfiniteQuery({
    queryKey,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetcher({ startPage: pageParam, signal }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
  })

  const posts = useMemo(() => {
    const pages = query.data?.pages || []
    return dedupeById(pages.flatMap((page) => page.items))
  }, [query.data])

  return { ...query, posts }
}

export function useFollowingPosts() {
  return usePaginatedPosts(["posts", "following"], getFollowingPosts)
}

export function useExplorePosts() {
  return usePaginatedPosts(["posts", "explore"], getExplorePosts)
}
