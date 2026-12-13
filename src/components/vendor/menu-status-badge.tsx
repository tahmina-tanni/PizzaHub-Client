import { MENU_STATUS_LABELS, type MenuStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

const styles: Record<MenuStatus, string> = {
  pending: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  inactive: "border-border bg-muted text-muted-foreground",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

export function MenuStatusBadge({ status }: { status: MenuStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status],
      )}
    >
      {MENU_STATUS_LABELS[status]}
    </span>
  );
}
