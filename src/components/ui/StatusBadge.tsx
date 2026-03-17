"use client";

interface StatusBadgeProps {
  status: "online" | "offline" | "warning" | "error" | "info";
  label: string;
  pulse?: boolean;
}

const statusConfig = {
  online:  { dot: "bg-green-400",  text: "text-green-400",  bg: "bg-green-400/10 border-green-400/30" },
  offline: { dot: "bg-slate-500",  text: "text-slate-400",  bg: "bg-slate-500/10 border-slate-500/30" },
  warning: { dot: "bg-yellow-400", text: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/30" },
  error:   { dot: "bg-red-400",    text: "text-red-400",    bg: "bg-red-400/10 border-red-400/30" },
  info:    { dot: "bg-blue-400",   text: "text-blue-400",   bg: "bg-blue-400/10 border-blue-400/30" },
};

export function StatusBadge({ status, label, pulse = false }: StatusBadgeProps) {
  const c = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} ${pulse ? "pulse-dot" : ""}`} />
      {label}
    </span>
  );
}
