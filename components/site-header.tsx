import Link from "next/link";

import { Logo } from "./logo";
import { ThemeMenu } from "./theme-menu";

/**
 * The bar that's always at the top. Its logo always links to the home page. The
 * theme button is always on the right, and doesn't move the logo. The bar is
 * above PageNav, so its menu is too.
 *
 * If the bar's height changes, update these too:
 *   - The space for it in PageShell.
 *   - PageNav's position.
 *   - `scroll-padding-top` in styles/base.css.
 */
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-center border-b bg-background px-4 sm:px-8 lg:justify-start">
      <Link
        href="/"
        aria-label="Mutuals home"
        className="flex min-h-11 items-center rounded-lg transition-opacity hover:opacity-80"
      >
        <Logo className="h-7 w-auto sm:h-8" />
      </Link>
      <div className="absolute inset-y-0 right-4 flex items-center sm:right-8">
        <ThemeMenu />
      </div>
    </header>
  );
}
