import { describe, expect, it } from "vitest"
import {
  isVisibleComment,
  isVisiblePost,
  isVisibleStory,
  isVisibleUser,
} from "@/lib/filters"

describe("prefix visibility filters", () => {
  it("filters users by case-sensitive username prefix", () => {
    expect(isVisibleUser({ username: "mkn_chef" })).toBe(true)
    expect(isVisibleUser({ username: "MKN_chef" })).toBe(false)
    expect(isVisibleUser({ username: "chef" })).toBe(false)
    expect(isVisibleUser({})).toBe(false)
    expect(isVisibleUser(null)).toBe(false)
  })

  it("filters posts requiring both prefixed caption and owner username", () => {
    expect(
      isVisiblePost({ caption: "mkn_rawon", user: { username: "mkn_chef" } })
    ).toBe(true)
    expect(
      isVisiblePost({ caption: "mkn_", user: { username: "mkn_chef" } })
    ).toBe(true)
    expect(
      isVisiblePost({ caption: "rawon", user: { username: "mkn_chef" } })
    ).toBe(false)
    expect(
      isVisiblePost({ caption: "mkn_rawon", user: { username: "chef" } })
    ).toBe(false)
    expect(
      isVisiblePost({ caption: "MKN_rawon", user: { username: "mkn_chef" } })
    ).toBe(false)
    expect(isVisiblePost({ caption: "mkn_rawon" })).toBe(false)
    expect(isVisiblePost({ caption: "mkn_rawon", user: null })).toBe(false)
    expect(isVisiblePost(null)).toBe(false)
  })

  it("filters stories with the same rule as posts", () => {
    expect(
      isVisibleStory({ caption: "mkn_soto", user: { username: "mkn_ani" } })
    ).toBe(true)
    expect(
      isVisibleStory({ caption: "soto", user: { username: "mkn_ani" } })
    ).toBe(false)
    expect(
      isVisibleStory({ caption: "mkn_soto", user: { username: "MKN_ani" } })
    ).toBe(false)
    expect(isVisibleStory({ caption: "mkn_soto" })).toBe(false)
  })

  it("filters comments by author username only (comment body has no prefix)", () => {
    expect(
      isVisibleComment({
        comment: "Kelihatan enak!",
        user: { username: "mkn_budi" },
      })
    ).toBe(true)
    expect(
      isVisibleComment({
        comment: "mkn_enak",
        user: { username: "budi" },
      })
    ).toBe(false)
    expect(
      isVisibleComment({
        comment: "Enak!",
        user: { username: "MKN_budi" },
      })
    ).toBe(false)
    expect(isVisibleComment({ comment: "Enak!" })).toBe(false)
    expect(isVisibleComment(null)).toBe(false)
  })
})
