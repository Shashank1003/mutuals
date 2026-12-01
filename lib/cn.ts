import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Joins class names, skipping falsy values. When Tailwind classes conflict, the
 * last one wins, so components can accept a `className` that overrides theirs.
 *
 * @example cn("p-2", isActive && "bg-primary", className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
