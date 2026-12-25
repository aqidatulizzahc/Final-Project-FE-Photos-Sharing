import { useState } from "react"
import { useNavigate, useSearchParams } from "react-router"
import { uploadImage } from "@/api/upload"
import { PhotoPicker } from "@/components/shared/PhotoPicker"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCreatePost } from "@/features/post/hooks/usePostMutations"
import { cn } from "@/lib/utils"

export default function CreatePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeType = searchParams.get("type") === "story" ? "story" : "post"

  const createMutation = useCreatePost()
  const [file, setFile] = useState(null)
  const [uploadedUrl, setUploadedUrl] = useState("")
  const [caption, setCaption] = useState("")
  const [fileError, setFileError] = useState("")
  const [submitError, setSubmitError] = useState("")
  const [isUploading, setIsUploading] = useState(false)

  const isBusy = isUploading || createMutation.isPending

  function handleSelectType(type) {
    setSearchParams(type === "story" ? { type: "story" } : {}, {
      replace: true,
    })
  }

  function handleSelectFile(nextFile) {
    setFile(nextFile)
    setUploadedUrl("")
    setFileError("")
    setSubmitError("")
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError("")

    if (!file && !uploadedUrl) {
      setFileError("Pilih foto makanan terlebih dahulu.")
      return
    }

    let finalImageUrl = uploadedUrl
    if (!finalImageUrl) {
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

    try {
      await createMutation.mutateAsync({ imageUrl: finalImageUrl, caption })
      navigate("/profile", {
        replace: true,
        state: { notice: "Post diterbitkan" },
      })
    } catch (error) {
      setSubmitError(
        `${error?.message || "Post gagal diterbitkan."} Foto sudah terunggah; tekan Terbitkan untuk mencoba lagi tanpa mengunggah ulang.`
      )
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl leading-7 font-bold tracking-tight text-foreground">
        Buat
      </h1>

      <div
        role="tablist"
        aria-label="Jenis konten"
        className="grid grid-cols-2 gap-1 rounded-control border border-border bg-card p-1 shadow-card"
      >
        {[
          { key: "post", label: "Post" },
          { key: "story", label: "Story" },
        ].map((tab) => {
          const isActive = activeType === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectType(tab.key)}
              className={cn(
                "min-h-11 rounded-[10px] text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeType === "story" ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              Fitur membuat story akan hadir pada Fase 7.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSelectType("post")}
              className="mt-4"
            >
              Buat post sekarang
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {submitError ? (
                <div
                  role="alert"
                  className="rounded-control border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary"
                >
                  {submitError}
                </div>
              ) : null}

              {uploadedUrl && !submitError ? (
                <div
                  role="status"
                  className="rounded-control border border-border bg-secondary px-3.5 py-2.5 text-xs font-medium text-foreground"
                >
                  Foto siap diterbitkan.
                </div>
              ) : null}

              <PhotoPicker
                label="Foto makanan"
                file={file}
                error={fileError}
                disabled={isBusy}
                onSelectFile={handleSelectFile}
                onValidationError={setFileError}
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="create-caption">Caption</Label>
                  <span className="text-xs font-medium text-muted-foreground">
                    Opsional
                  </span>
                </div>
                <Textarea
                  id="create-caption"
                  placeholder="Ceritakan menu atau rasanya..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  disabled={isBusy}
                />
              </div>

              <Button type="submit" disabled={isBusy} className="w-full">
                {isUploading
                  ? "Mengunggah foto..."
                  : createMutation.isPending
                    ? "Menerbitkan..."
                    : "Terbitkan"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
