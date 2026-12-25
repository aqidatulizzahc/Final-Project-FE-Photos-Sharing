import { useState } from "react"
import { uploadImage } from "@/api/upload"
import { PhotoPicker } from "@/components/shared/PhotoPicker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useUpdatePost } from "@/features/post/hooks/usePostMutations"

function EditPostForm({ post, onClose, onSaved }) {
  const updateMutation = useUpdatePost(post.id)
  const [caption, setCaption] = useState(post.caption || "")
  const [file, setFile] = useState(null)
  const [uploadedUrl, setUploadedUrl] = useState("")
  const [fileError, setFileError] = useState("")
  const [submitError, setSubmitError] = useState("")
  const [isUploading, setIsUploading] = useState(false)

  const isBusy = isUploading || updateMutation.isPending

  function handleSelectFile(nextFile) {
    setFile(nextFile)
    setUploadedUrl("")
    setFileError("")
    setSubmitError("")
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError("")

    let finalImageUrl = uploadedUrl || post.imageUrl || ""

    if (file && !uploadedUrl) {
      setIsUploading(true)
      try {
        const result = await uploadImage(file)
        finalImageUrl = result.url
        setUploadedUrl(result.url)
      } catch (error) {
        setSubmitError(error?.message || "Foto gagal diunggah. Coba lagi.")
        return
      } finally {
        setIsUploading(false)
      }
    }

    if (!finalImageUrl) {
      setFileError("Pilih foto terlebih dahulu.")
      return
    }

    try {
      await updateMutation.mutateAsync({ imageUrl: finalImageUrl, caption })
      onClose()
      if (onSaved) onSaved("Post diperbarui")
    } catch (error) {
      const hint = uploadedUrl
        ? " Foto sudah terunggah; tekan Simpan untuk mencoba lagi tanpa mengunggah ulang."
        : ""
      setSubmitError((error?.message || "Post gagal diperbarui.") + hint)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
      {submitError ? (
        <div
          role="alert"
          className="rounded-control border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary"
        >
          {submitError}
        </div>
      ) : null}

      <PhotoPicker
        label="Foto"
        currentImageUrl={post.imageUrl || ""}
        file={file}
        error={fileError}
        disabled={isBusy}
        onSelectFile={handleSelectFile}
        onValidationError={setFileError}
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor={`edit-caption-${post.id}`}>Caption</Label>
          <span className="text-xs font-medium text-muted-foreground">
            Opsional
          </span>
        </div>
        <Textarea
          id={`edit-caption-${post.id}`}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Tulis cerita tentang makanan ini..."
          disabled={isBusy}
        />
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isBusy}
        >
          Batal
        </Button>
        <Button type="submit" disabled={isBusy}>
          {isUploading
            ? "Mengunggah foto..."
            : updateMutation.isPending
              ? "Menyimpan..."
              : "Simpan"}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function EditPostDialog({ post, open, onOpenChange, onSaved }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit post</DialogTitle>
          <DialogDescription>
            Ubah foto atau caption postingan Anda.
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <EditPostForm
            key={post.id}
            post={post}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
