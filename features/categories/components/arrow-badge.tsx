import { cn } from "@/lib/cn";

interface ArrowBadgeProps {
  /** Use "right" for pages in this app, and "up-right" for other websites. */
  direction: "right" | "up-right";
}

/**
 * A round arrow for the end of a row. When the row is hovered, a second arrow
 * slides in as the first one slides out. The row needs the `group` class.
 */
export function ArrowBadge({ direction }: ArrowBadgeProps) {
  const isRight = direction === "right";

  return (
    <span
      aria-hidden="true"
      className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-background text-primary transition-colors duration-300 group-hover:border-transparent group-hover:bg-primary-foreground group-hover:text-accent"
    >
      <ArrowIcon
        direction={direction}
        className={cn(
          isRight
            ? "group-hover:translate-x-10"
            : "group-hover:translate-x-10 group-hover:-translate-y-10",
        )}
      />
      <ArrowIcon
        direction={direction}
        className={cn(
          "absolute group-hover:translate-0",
          isRight ? "-translate-x-10" : "-translate-x-10 translate-y-10",
        )}
      />
    </span>
  );
}

function ArrowIcon({
  direction,
  className,
}: ArrowBadgeProps & { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "size-5 transition-transform duration-500 ease-out motion-reduce:transition-none",
        className,
      )}
    >
      <path
        d={
          direction === "right"
            ? "M4 12h16m0 0-6-6m6 6-6 6"
            : "M6 18 18 6m0 0H8.5M18 6v9.5"
        }
      />
    </svg>
  );
}
