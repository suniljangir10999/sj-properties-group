import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-[#0F5132] text-white hover:bg-emerald-800 shadow-sm",
        amber:
          "bg-gradient-to-r from-[#D97706] to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-md",
        outline:
          "border border-slate-300 bg-white hover:bg-slate-100 text-slate-700",
        ghost: "hover:bg-slate-100 text-slate-700",
        destructive: "bg-rose-600 text-white hover:bg-rose-700",
      },
      size: {
        default: "px-4 py-2.5",
        sm: "px-3 py-1.5 text-xs rounded-lg",
        lg: "px-6 py-3 text-sm",
        icon: "p-2 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
