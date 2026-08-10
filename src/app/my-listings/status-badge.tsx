import type { ItemStatus } from "@/types/database";

const STYLES: Record<ItemStatus, string> = {
  open: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  claimed:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  returned:
    "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  closed: "bg-black/10 text-black/60 dark:bg-white/10 dark:text-white/60",
};

const LABELS: Record<ItemStatus, string> = {
  open: "Open",
  claimed: "Claimed",
  returned: "Returned",
  closed: "Closed",
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
