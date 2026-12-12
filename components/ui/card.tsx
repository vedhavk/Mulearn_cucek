import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <article className={cn("min-w-0 rounded-panel border border-line bg-white", className)} {...props} />;
}
