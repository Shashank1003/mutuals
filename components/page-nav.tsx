import Link from "next/link";

import { BackButton } from "./back-button";
import { PageBackground } from "./page-background";

export interface Breadcrumb {
  label: string;
  href: string;
}

const LINK_CLASS =
  "inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-primary";

interface PageNavProps {
  /** The pages between the home page and this one, from the top down. */
  parents?: Breadcrumb[];
  /** This page's name. Leave it out while it's loading. */
  current?: string;
}

/**
 * The Back button and breadcrumbs, for every page except the home page. Put it
 * first in PageShell, and use `isWide`. They're in one row, below SiteHeader and
 * just above the page's title, and line up with the content.
 *
 * The row is always visible. It has no edges, because its background matches the
 * page's, and content fades out behind it. To line up with the content, its
 * width and side padding must match PageShell's.
 *
 * If the row's height or position changes, update these too:
 *   - The space for it below.
 *   - PageBackground's position below, which moves it back to the top of the screen.
 *   - `scroll-padding-top` in styles/base.css.
 */
export function PageNav({ parents = [], current }: PageNavProps) {
  return (
    // PageShell only leaves space for SiteHeader, so this is for the row.
    <div className="h-12 sm:h-10">
      {/* The faded part doesn't block clicks on what's behind it. */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-30 h-15 px-4 pt-2 sm:px-8">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-clip bg-background mask-b-from-80%"
        >
          <PageBackground isCalm className="absolute -top-16" />
        </div>
        <div className="pointer-events-auto mx-auto flex max-w-2xl items-center text-sm sm:gap-6">
          <BackButton fallbackHref={parents.at(-1)?.href ?? "/"} />
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex min-w-0 items-center">
              <li className="flex shrink-0 items-center">
                <Link href="/" className={LINK_CLASS}>
                  Home
                </Link>
              </li>
              {parents.map(({ label, href }) => (
                <li key={href} className="flex shrink-0 items-center">
                  <Separator />
                  <Link href={href} className={LINK_CLASS}>
                    {label}
                  </Link>
                </li>
              ))}
              {current && (
                <li className="flex min-w-0 items-center">
                  <Separator />
                  {/* Long names are cut short, but the heading has the full one. */}
                  <span
                    aria-current="page"
                    title={current}
                    className="truncate"
                  >
                    {current}
                  </span>
                </li>
              )}
            </ol>
          </nav>
        </div>
      </div>
    </div>
  );
}

function Separator() {
  return (
    <span aria-hidden="true" className="px-1 text-muted-foreground sm:px-2">
      /
    </span>
  );
}
