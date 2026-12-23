import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** "ink" for the main action, "plain" for the one next to it. */
  variant?: "ink" | "plain";
}

export function Button({ variant = "ink", type = "button", className = "", ...props }: ButtonProps) {
  const look =
    variant === "ink" ? "bg-accent px-5 text-on-accent hover:bg-foreground hover:text-background" : "text-accent hover:underline";
  return <button type={type} className={`min-h-11 py-2 font-semibold ${look} ${className}`} {...props} />;
}
