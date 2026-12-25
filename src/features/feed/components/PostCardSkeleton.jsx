import { Skeleton } from "@/components/ui/skeleton"

export function PostCardSkeleton() {
  return (
    <div className="rounded-card border border-border bg-card p-3 shadow-card sm:p-4">
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="size-11 rounded-avatar" />
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
      <Skeleton className="aspect-[4/5] w-full rounded-photo" />
      <div className="mt-3 flex items-center gap-4 px-2">
        <Skeleton className="h-6 w-12" />
        <Skeleton className="h-6 w-6" />
      </div>
      <div className="mt-2 space-y-1.5 px-2">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  )
}
