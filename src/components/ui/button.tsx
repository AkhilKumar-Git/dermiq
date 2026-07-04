import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  asChild?: boolean;
}) {
  const Comp = asChild ? "span" : "button";

  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        {
          "bg-teal text-white hover:bg-teal-dark": variant === "default",
          "border border-slate-200 bg-white text-slate hover:bg-slate-50":
            variant === "outline",
          "text-slate hover:bg-slate-100": variant === "ghost",
          "h-10 px-4 py-2 text-sm": size === "default",
          "h-9 px-3 text-sm": size === "sm",
          "h-12 px-8 text-base": size === "lg",
        },
        className
      )}
      {...props}
    />
  );
}
