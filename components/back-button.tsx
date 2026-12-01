"use client";

import { useRouter } from "next/navigation";

/** TypeScript doesn't include this yet, and older browsers don't have it. */
type WindowWithNavigation = Window & {
  navigation?: { canGoBack: boolean };
};

interface BackButtonProps {
  /** Where to go if the previous page isn't on this site. */
  fallbackHref: string;
}

/**
 * Goes to the previous page, but never leaves the site. It's always visible: in
 * PageNav's bar on large screens, or in SiteHeader's bar on smaller ones. The
 * breadcrumbs depend on its position and width on large screens.
 */
export function BackButton({ fallbackHref }: BackButtonProps) {
  const router = useRouter();

  function handleClick() {
    // Unlike the history's length, this ignores pages on other sites.
    if ((window as WindowWithNavigation).navigation?.canGoBack) {
      router.back();
    } else {
      // Replace this page, so going back again doesn't return to it.
      router.replace(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group fixed top-2.5 left-4 z-40 inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full border bg-background text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary sm:left-8 sm:px-4 lg:top-17.5 lg:w-24"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 text-primary transition-transform duration-300 ease-out group-hover:-translate-x-1 motion-reduce:transition-none"
      >
        <path d="M20 12H4m0 0 6-6m-6 6 6 6" />
      </svg>
      {/* Phones only have room for the arrow. */}
      <span className="max-sm:sr-only">Back</span>
    </button>
  );
}
