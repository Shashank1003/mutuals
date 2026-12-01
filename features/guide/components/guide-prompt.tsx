import Link from "next/link";

/** Links to the guide, for people who don't have a file to upload yet. */
export function GuidePrompt() {
  return (
    <div className="mt-6 text-center sm:mt-8">
      <p className="text-sm text-muted-foreground sm:text-base">
        Don&apos;t have your .zip file yet?
      </p>
      <Link
        href="/guide"
        className="group mt-3 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-primary bg-primary/10 px-5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground sm:px-6 sm:text-base"
      >
        How to create an Instagram export
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
        >
          <path d="M4 12h16m0 0-6-6m6 6-6 6" />
        </svg>
      </Link>
    </div>
  );
}
