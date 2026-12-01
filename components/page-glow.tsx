import { cn } from "@/lib/cn";

/**
 * A soft glow that stays still while the page scrolls. PageShell shows it behind
 * the page. PageNav draws it again behind its row, so the row blends in. Both
 * must start at the top of the screen, or they won't match.
 */
export function PageGlow({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-x-0 h-lvh bg-[radial-gradient(44rem_30rem_at_50%_40%,color-mix(in_oklab,var(--primary)_25%,transparent),transparent_70%)]",
        className,
      )}
    />
  );
}
