import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  lines?: number;
};

export function Skeleton({ className, lines = 3, ...props }: SkeletonProps) {
  return (
    <div className={cn("skeleton-card", className)} {...props}>
      {Array.from({ length: lines }).map((_, index) => (
        <span key={index} className="skeleton-line" style={{ width: `${Math.max(42, 92 - index * 16)}%` }} />
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 3, className = "grid grid-3" }: { count?: number; className?: string }) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} />
      ))}
    </div>
  );
}
