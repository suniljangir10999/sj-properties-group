import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "amber" | "outline" | "success";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variants = {
    default: "bg-slate-100 text-slate-700",
    amber: "bg-amber-400 text-slate-950 font-extrabold",
    outline: "border border-slate-200 bg-white text-slate-600",
    success: "bg-emerald-100 text-emerald-800",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-[11px] font-bold",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
