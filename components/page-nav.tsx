import Link from "next/link";

import { BackButton } from "./back-button";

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
 * first in PageShell. The breadcrumbs are always visible, in a bar below
 * SiteHeader. On large screens, the Back button is in this bar too.
 *
 * If the bar's height changes, update these too:
 *   - The space for it below.
 *   - BackButton's position.
 *   - `scroll-padding-top` in styles/base.css.
 */
export function PageNav({ parents = [], current }: PageNavProps) {
  return (
    <>
      <BackButton fallbackHref={parents.at(-1)?.href ?? "/"} />
      {/* PageShell only leaves space for SiteHeader, so this is for the bar. */}
      <div className="h-13 sm:h-11 lg:h-14">
        <nav
          aria-label="Breadcrumb"
          className="fixed inset-x-0 top-16 z-30 flex h-11 items-center border-b bg-background/85 px-4 text-sm backdrop-blur-lg sm:px-8 lg:h-14 lg:pl-36"
        >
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
                <span aria-current="page" title={current} className="truncate">
                  {current}
                </span>
              </li>
            )}
          </ol>
        </nav>
      </div>
    </>
  );
}

function Separator() {
  return (
    <span aria-hidden="true" className="px-1.5 text-muted-foreground sm:px-2">
      /
    </span>
  );
}
