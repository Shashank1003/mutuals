import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

// Every main and section heading uses these, so each level looks the same on
// every page. The spacing rules are in the README's Styling section.

interface HeadingProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

/** The page's main heading. */
export function PageHeading({ id, className, children }: HeadingProps) {
  return (
    <h1
      id={id}
      className={cn(
        "text-3xl font-semibold text-balance wrap-anywhere sm:text-4xl",
        className,
      )}
    >
      {children}
    </h1>
  );
}

/** Explains the page. */
function PageDescription({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
      {children}
    </p>
  );
}

interface PageHeaderProps {
  id?: string;
  title: string;
  description?: string;
  /** A short detail to show next to the title, such as a count. */
  badge?: string;
  /** A control to show on the right, beside the title. */
  action?: ReactNode;
  className?: string;
}

/** The top of every page, with the space below it. */
export function PageHeader({
  id,
  title,
  description,
  badge,
  action,
  className,
}: PageHeaderProps) {
  const heading = (
    <PageHeading id={id} className="min-w-0">
      {title}
    </PageHeading>
  );

  return (
    <header className={cn("mb-6 sm:mb-8", className)}>
      {action ? (
        <div className="flex items-center justify-between gap-2 sm:gap-6">
          {/* On phones, if the control is there, the title is as wide as its
              longest word. Words aren't split, and the control gets the rest
              of the space. */}
          <PageHeading
            id={id}
            className="max-sm:shrink-0 max-sm:wrap-break-word max-sm:not-only:w-min max-sm:only:shrink sm:min-w-0"
          >
            {title}
          </PageHeading>
          {action}
        </div>
      ) : badge ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {heading}
          <p className="rounded-full border bg-muted px-3 py-1 text-sm font-medium text-primary tabular-nums">
            {badge}
          </p>
        </div>
      ) : (
        heading
      )}
      {description && <PageDescription>{description}</PageDescription>}
    </header>
  );
}

/** The heading for part of a page. */
export function SectionHeading({ id, className, children }: HeadingProps) {
  return (
    <h2
      id={id}
      className={cn(
        "text-xl font-semibold text-balance sm:text-2xl",
        className,
      )}
    >
      {children}
    </h2>
  );
}
