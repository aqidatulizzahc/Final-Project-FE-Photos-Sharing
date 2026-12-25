import { CAPTION_PREFIX, USERNAME_PREFIX } from "@/config/constants"
import { hasPrefix } from "@/lib/prefix"

export const isVisibleUser = (user) =>
  Boolean(user && hasPrefix(user.username, USERNAME_PREFIX))

export const isVisiblePost = (post) =>
  Boolean(
    post &&
      hasPrefix(post.caption, CAPTION_PREFIX) &&
      hasPrefix(post.user?.username, USERNAME_PREFIX)
  )

export const isVisibleStory = (story) =>
  Boolean(
    story &&
      hasPrefix(story.caption, CAPTION_PREFIX) &&
      hasPrefix(story.user?.username, USERNAME_PREFIX)
  )

export const isVisibleComment = (comment) =>
  Boolean(comment && hasPrefix(comment.user?.username, USERNAME_PREFIX))
