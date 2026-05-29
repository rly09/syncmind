import type { ButtonHTMLAttributes, ReactNode } from "react"
import { cn } from "~utils/style"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode
  variant?: "primary" | "secondary" | "ghost"
}

export function Button({ className, children, icon, variant = "secondary", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-brand-500 text-ink-950 hover:bg-brand-400",
        variant === "secondary" && "border border-white/10 bg-white/[0.07] text-white hover:bg-white/[0.11]",
        variant === "ghost" && "text-white/72 hover:bg-white/[0.08] hover:text-white",
        className
      )}
      {...props}>
      {icon}
      {children}
    </button>
  )
}
