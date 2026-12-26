import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const normalized = status.toLowerCase();
  const padding = size === "sm" ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-xs";

  if (
    normalized.includes("healthy") ||
    normalized.includes("on track") ||
    normalized.includes("paid on time") ||
    normalized.includes("strong") ||
    normalized.includes("submitted")
  ) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-teal-light font-medium text-teal-dark ${padding}`}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        {status}
      </span>
    );
  }

  if (normalized.includes("high") || normalized.includes("missed") || normalized.includes("grace")) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-[#FDF0ED] font-medium text-[#B83B2A] ${padding}`}
      >
        <ShieldAlert className="h-3.5 w-3.5" />
        {status}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-gold-light font-medium text-[#8B6B1E] ${padding}`}
    >
      <AlertTriangle className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}
