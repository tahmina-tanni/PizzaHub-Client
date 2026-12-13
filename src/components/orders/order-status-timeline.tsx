import type { OrderTimelineStep } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

export function OrderStatusTimeline({ steps }: { steps: OrderTimelineStep[] }) {
  return (
    <ol className="relative space-y-0">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast ? (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[0.6875rem] top-6 h-[calc(100%-0.75rem)] w-0.5",
                  step.state === "completed" ? "bg-primary/50" : "bg-border",
                )}
              />
            ) : null}
            <span
              aria-hidden
              className={cn(
                "relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2",
                step.state === "completed" &&
                  "border-primary bg-primary text-primary-foreground",
                step.state === "current" &&
                  "border-primary bg-background text-primary",
                step.state === "upcoming" && "border-border bg-background text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  step.state === "completed" && "bg-primary-foreground",
                  step.state === "current" && "animate-pulse bg-primary",
                  step.state === "upcoming" && "bg-muted-foreground/40",
                )}
              />
            </span>
            <div className="min-w-0 pt-0.5">
              <p
                className={cn(
                  "text-sm font-medium",
                  step.state === "upcoming" ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {step.label}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {step.state === "upcoming"
                  ? "Waiting"
                  : step.state === "current"
                    ? "In progress"
                    : formatDateTime(step.at)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
