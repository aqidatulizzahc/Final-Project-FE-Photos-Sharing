import { useState } from "react"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useDeletePost } from "@/features/post/hooks/usePostMutations"

export function DeletePostDialog({ postId, open, onOpenChange, onDeleted }) {
  const deleteMutation = useDeletePost()
  const [errorMessage, setErrorMessage] = useState("")

  async function handleDelete() {
    setErrorMessage("")
    try {
      await deleteMutation.mutateAsync(postId)
      onOpenChange(false)
      if (onDeleted) onDeleted()
    } catch (error) {
      setErrorMessage(error?.message || "Post gagal dihapus. Coba lagi.")
    }
  }

  function handleOpenChange(nextOpen) {
    if (!deleteMutation.isPending) {
      if (!nextOpen) setErrorMessage("")
      onOpenChange(nextOpen)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus post ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Hapus post ini? Tindakan ini tidak bisa dibatalkan.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errorMessage ? (
          <p
            role="alert"
            className="mt-4 rounded-control border border-primary/25 bg-primary/10 px-3 py-2 text-xs font-medium text-primary"
          >
            {errorMessage}
          </p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Batal
          </AlertDialogCancel>
          <Button
            type="button"
            variant="default"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Menghapus..." : "Hapus"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
