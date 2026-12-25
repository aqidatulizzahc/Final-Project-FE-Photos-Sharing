import { useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Delete02Icon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DeletePostDialog } from "@/features/post/components/DeletePostDialog"
import { EditPostDialog } from "@/features/post/components/EditPostDialog"

export function PostOwnerMenu({ post, onDeleted, onSaved }) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="Opsi post">
          <HugeiconsIcon icon={MoreHorizontalIcon} size={22} strokeWidth={2} />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setEditOpen(true)}>
            <HugeiconsIcon icon={PencilEdit01Icon} size={18} strokeWidth={1.85} />
            Edit post
          </DropdownMenuItem>
          <DropdownMenuItem destructive onClick={() => setDeleteOpen(true)}>
            <HugeiconsIcon icon={Delete02Icon} size={18} strokeWidth={1.85} />
            Hapus post
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditPostDialog
        post={post}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={onSaved}
      />

      <DeletePostDialog
        postId={post.id}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={onDeleted}
      />
    </>
  )
}
