"use client";

import Image from "next/image";
import Link from "next/link";

import { useCategoryFiles } from "./category-files-provider";

/**
 * The bar that's always at the top, with the logo. If there's an upload, the
 * logo links to the connections page. Otherwise, it links to the home page.
 *
 * If the bar's height changes, update these too:
 *   - The space for it in PageShell.
 *   - The positions of PageNav's bar and BackButton.
 *   - `scroll-padding-top` in styles/base.css.
 */
export function SiteHeader() {
  const { hasUpload } = useCategoryFiles();

  return (
    // The logo is centered on smaller screens, because the Back button is on
    // the left of the bar.
    <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-center border-b bg-background/85 px-4 backdrop-blur-lg sm:px-8 lg:justify-start">
      <Link
        href={hasUpload ? "/categories" : "/"}
        className="flex min-h-11 items-center rounded-lg transition-opacity hover:opacity-80"
      >
        <Image
          src="/mutuals-logo.svg"
          alt={hasUpload ? "Mutuals: your connections" : "Mutuals home"}
          width={502}
          height={98}
          loading="eager"
          className="h-7 w-auto sm:h-8"
        />
      </Link>
    </header>
  );
}
