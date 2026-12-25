import { Skeleton } from "@/components/ui/skeleton"

export function ExploreGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} className="aspect-square w-full rounded-photo" />
      ))}
    </div>
  )
}
