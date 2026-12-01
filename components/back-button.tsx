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
 * Goes to the previous page, but never leaves the site. It's before the
 * breadcrumbs in PageNav. On phones, the margin lines the arrow up with the
 * content, because the button is wider than the arrow.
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
      className="group inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold text-foreground transition-colors hover:text-primary max-sm:-ml-3"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 text-primary transition-transform duration-300 ease-out group-hover:-translate-x-1 motion-reduce:transition-none"
      >
        <path d="M20 12H4m0 0 6-6m-6 6 6 6" />
      </svg>
      {/* Phones only have room for the arrow. */}
      <span className="max-sm:sr-only">Back</span>
    </button>
  );
}
