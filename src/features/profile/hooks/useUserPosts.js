import { useMemo } from "react"
import { useInfiniteQuery } from "@tanstack/react-query"
import { getUserPosts } from "@/api/post"
import { dedupeById } from "@/lib/collectPages"

export function useUserPosts(userId) {
  const query = useInfiniteQuery({
    queryKey: ["posts", "user", userId],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getUserPosts(userId, { startPage: pageParam, signal }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: Boolean(userId),
  })

  const posts = useMemo(() => {
    const pages = query.data?.pages || []
    return dedupeById(pages.flatMap((page) => page.items))
  }, [query.data])

  return { ...query, posts }
}
