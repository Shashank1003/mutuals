"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useCategoryFiles } from "@/components/category-files-provider";

/**
 * Shows which file is open, or how many if the export was split, with a button
 * to remove them. It's beside the connections page's title. Long names are cut
 * short to fit.
 */
export function UploadControl() {
  const router = useRouter();
  const { hasUpload, fileNames, removeUpload } = useCategoryFiles();
  const [isRemoving, setIsRemoving] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (!hasUpload) {
    return null;
  }

  const name =
    fileNames.length === 1 ? fileNames[0] : `${fileNames.length} .zip files`;

  async function handleRemove() {
    setIsRemoving(true);
    const isRemoved = await removeUpload();
    setIsRemoving(false);
    setHasError(!isRemoved);

    if (isRemoved) {
      router.replace("/");
    }
  }

  return (
    <div
      role="group"
      aria-label="Uploaded file"
      // It's taller than the title, so the margin stops it from moving the text.
      className="relative flex max-w-60 min-w-0 items-center rounded-full bg-background text-foreground inset-ring inset-ring-border sm:-my-1 sm:shrink-0 md:max-w-80"
    >
      {/* Shows that the file is in use, like a switch that's on. */}
      <span
        aria-hidden="true"
        className="ml-5 size-2.5 shrink-0 rounded-full bg-success max-sm:hidden"
      />
      <p
        className="truncate pr-1 pl-3 text-sm font-medium sm:px-3 sm:text-base"
        title={fileNames.join("\n")}
      >
        {name}
      </p>
      <button
        type="button"
        aria-label={`Remove ${name}`}
        title={fileNames.length === 1 ? "Remove file" : "Remove files"}
        disabled={isRemoving}
        onClick={() => void handleRemove()}
        className="grid h-12 w-11 shrink-0 cursor-pointer place-items-center rounded-r-full border-l text-muted-foreground -outline-offset-2 transition-colors hover:bg-danger hover:text-danger-foreground disabled:pointer-events-none disabled:opacity-50 sm:w-13"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="size-5"
        >
          <path d="m7 7 10 10M17 7 7 17" />
        </svg>
      </button>

      {hasError && (
        <div className="absolute top-full right-0 z-20 mt-2 w-72 max-w-[calc(100vw-4rem)] rounded-2xl border bg-card p-4 text-sm shadow-2xl">
          <p role="alert" className="text-danger">
            Your file couldn&apos;t be removed. Try again, or clear this
            site&apos;s data in your browser&apos;s settings. Clearing it also
            deletes your history.
          </p>
          <button
            type="button"
            onClick={() => setHasError(false)}
            className="mt-1 min-h-11 cursor-pointer font-semibold text-primary transition-colors hover:text-accent"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
