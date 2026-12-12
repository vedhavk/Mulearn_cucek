import { Container } from "@/components/shared/layout";
import { Skeleton } from "@/components/ui/skeleton";
export default function Loading() {
  return <Container className="space-y-7 py-section"><p role="status" className="sr-only">Loading content</p><Skeleton className="h-12 w-2/3 max-w-sm" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-52" />)}</div>
  </Container>;
}
