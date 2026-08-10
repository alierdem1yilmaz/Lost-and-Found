export type BadgeTone = "success" | "warning" | "danger" | "neutral" | "info";

const SOFT_TONE_CLASSES: Record<BadgeTone, string> = {
  success: "bg-green-50 text-green-700 ring-green-600/20",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/20",
  danger: "bg-red-50 text-red-700 ring-red-600/20",
  neutral: "bg-gray-100 text-gray-600 ring-gray-500/10",
  info: "bg-blue-50 text-blue-700 ring-blue-600/20",
};

const OUTLINE_TONE_CLASSES: Record<BadgeTone, string> = {
  success: "border-green-300 text-green-700",
  warning: "border-amber-300 text-amber-700",
  danger: "border-red-300 text-red-700",
  neutral: "border-gray-300 text-gray-600",
  info: "border-blue-300 text-blue-700",
};

export function Badge({
  tone,
  children,
  icon,
  variant = "soft",
}: {
  tone: BadgeTone;
  children: React.ReactNode;
  icon?: React.ReactNode;
  variant?: "soft" | "outline";
}) {
  if (variant === "outline") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border bg-white px-3 py-1 text-xs font-semibold tracking-wide uppercase ${OUTLINE_TONE_CLASSES[tone]}`}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${SOFT_TONE_CLASSES[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}
