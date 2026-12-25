import { useQuery } from "@tanstack/react-query"
import { getPostById } from "@/api/post"

export function usePostDetail(postId) {
  return useQuery({
    queryKey: ["post", postId],
    queryFn: ({ signal }) => getPostById(postId, { signal }),
    enabled: Boolean(postId),
  })
}
