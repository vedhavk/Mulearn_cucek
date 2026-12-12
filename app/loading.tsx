import { gamesEnabled } from "@/lib/journey/flag";
import { kuttanad } from "@/content/kuttanad";
import { SnakeBoat } from "@/components/journey/boats";
import { Container } from "@/components/shared/layout";
import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() {
  if (gamesEnabled) return <Container className="space-y-2 py-section">
    <SnakeBoat className="loading-boat color-boat w-28" /><p role="status" className="text-sm text-muted">{kuttanad.loading}</p>
  </Container>;
  return <Container className="space-y-7 py-section"><p role="status" className="sr-only">Loading content</p><Skeleton className="h-12 w-2/3 max-w-sm" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-52" />)}</div>
  </Container>;
}
