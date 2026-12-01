import Image from "next/image";
import Link from "next/link";

/**
 * The bar that's always at the top. Its logo always links to the home page.
 *
 * If the bar's height changes, update these too:
 *   - The space for it in PageShell.
 *   - PageNav's position.
 *   - `scroll-padding-top` in styles/base.css.
 */
export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-center border-b bg-background px-4 sm:px-8 lg:justify-start">
      <Link
        href="/"
        className="flex min-h-11 items-center rounded-lg transition-opacity hover:opacity-80"
      >
        <Image
          src="/mutuals-logo.svg"
          alt="Mutuals home"
          width={502}
          height={98}
          loading="eager"
          className="h-7 w-auto sm:h-8"
        />
      </Link>
    </header>
  );
}
