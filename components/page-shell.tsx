import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { PageHeader } from "./headings";

interface PageShellProps {
  /** Usually PageNav. Leave this out if the content includes it. */
  nav?: ReactNode;
  /** Leave this out if the content has its own main heading. */
  title?: string;
  description?: string;
  /** A control to show beside the title. */
  action?: ReactNode;
  /** For long content. It's a bit wider, and starts at the top of the page. */
  isWide?: boolean;
  children: ReactNode;
}

/** The layout that every page uses, with an optional heading. */
export function PageShell({
  nav,
  title,
  description,
  action,
  isWide = false,
  children,
}: PageShellProps) {
  return (
    <main
      className={cn(
        // The space at the top is for SiteHeader. Don't add `isolate` or a
        // z-index here, or SiteHeader would cover the Back button on phones.
        //
        // The gradient is a soft glow.
        "relative flex min-h-dvh flex-col items-center justify-center overflow-clip bg-[radial-gradient(44rem_30rem_at_50%_40%,color-mix(in_oklab,var(--primary)_25%,transparent),transparent_70%)] px-4 pt-20 pb-10 sm:px-8 sm:pt-24 sm:pb-16",
        isWide && "justify-start",
      )}
    >
      <div className={cn("w-full", isWide ? "max-w-2xl" : "max-w-md")}>
        {nav}

        {title && (
          <PageHeader
            title={title}
            description={description}
            action={action}
            className={cn(!isWide && "text-center")}
          />
        )}

        {children}
      </div>
    </main>
  );
}
