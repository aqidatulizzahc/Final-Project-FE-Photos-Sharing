import { useEffect, useId, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Image01Icon, ImageUpload01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { getSafeUrl } from "@/lib/safeUrl"
import { cn } from "@/lib/utils"
import { validateImageFile } from "@/lib/validators"

export function PhotoPicker({
  label = "Foto makanan",
  currentImageUrl = "",
  file,
  error,
  disabled = false,
  onSelectFile,
  onValidationError,
  className,
}) {
  const inputId = useId()
  const inputRef = useRef(null)
  const objectUrlRef = useRef(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [failedRemoteUrl, setFailedRemoteUrl] = useState(null)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  const safeCurrentUrl = getSafeUrl(currentImageUrl)
  const displayUrl = file ? previewUrl : safeCurrentUrl
  const remoteFailed = !file && displayUrl && failedRemoteUrl === displayUrl

  function handleChange(event) {
    const selected = event.target.files?.[0] || null
    event.target.value = ""
    if (!selected) return

    const validationError = validateImageFile(selected)
    if (validationError) {
      if (onValidationError) onValidationError(validationError)
      return
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }
    const nextPreview = URL.createObjectURL(selected)
    objectUrlRef.current = nextPreview
    setPreviewUrl(nextPreview)
    setFailedRemoteUrl(null)
    if (onValidationError) onValidationError("")
    if (onSelectFile) onSelectFile(selected)
  }

  function triggerPick() {
    if (!disabled) {
      inputRef.current?.click()
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={inputId}>{label}</Label>
        <span className="text-xs font-medium text-muted-foreground">
          JPG, PNG, WebP · maks 5 MB
        </span>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        disabled={disabled}
        className="sr-only"
      />

      {displayUrl ? (
        <div className="space-y-2">
          <div className="overflow-hidden rounded-photo border border-border bg-muted">
            {remoteFailed ? (
              <div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <HugeiconsIcon icon={Image01Icon} size={32} strokeWidth={1.5} />
                <span className="text-xs font-medium">Foto tidak tersedia</span>
              </div>
            ) : (
              <img
                src={displayUrl}
                alt="Pratinjau foto"
                className="aspect-[4/5] w-full object-cover"
                onError={() => {
                  if (!file) setFailedRemoteUrl(displayUrl)
                }}
              />
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={triggerPick}
            disabled={disabled}
            className="w-full"
          >
            <HugeiconsIcon icon={ImageUpload01Icon} size={18} strokeWidth={1.85} />
            Ganti foto
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={triggerPick}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          className={cn(
            "flex aspect-[4/5] w-full flex-col items-center justify-center gap-3 rounded-photo border border-dashed bg-muted/60 px-6 text-center transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-primary" : "border-border"
          )}
        >
          <span
            aria-hidden="true"
            className="inline-flex size-14 items-center justify-center rounded-avatar bg-card text-primary shadow-card"
          >
            <HugeiconsIcon icon={ImageUpload01Icon} size={26} strokeWidth={1.85} />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Pilih foto makanan
            </p>
            <p className="text-xs text-muted-foreground">
              Format JPG, PNG, atau WebP (maksimal 5 MB)
            </p>
          </div>
        </button>
      )}

      {error ? (
        <p role="alert" className="text-xs font-medium text-primary">
          {error}
        </p>
      ) : null}
    </div>
  )
}
