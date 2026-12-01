import Link from "next/link";
import { useState } from "react";

import { useCategoryFiles } from "@/components/category-files-provider";
import { PageHeader } from "@/components/headings";
import { formatExportDate } from "@/lib/export-details";

interface CurrentUploadProps {
  /** Called once the upload has been removed. */
  onRemoved: () => void;
}

/**
 * Shows which file is uploaded, or how many if the export was split. It can be
 * removed, or its lists can be opened. It's the same shape as the upload form.
 */
export function CurrentUpload({ onRemoved }: CurrentUploadProps) {
  const { fileNames, details, removeUpload } = useCategoryFiles();
  const [isRemoving, setIsRemoving] = useState(false);
  const [hasError, setHasError] = useState(false);

  const isSingle = fileNames.length === 1;
  const name = isSingle ? fileNames[0] : `${fileNames.length} .zip files`;

  async function handleRemove() {
    setIsRemoving(true);
    setHasError(false);
    const isRemoved = await removeUpload();
    setIsRemoving(false);
    setHasError(!isRemoved);

    if (isRemoved) {
      onRemoved();
    }
  }

  return (
    <>
      <PageHeader
        title={isSingle ? "Your file is ready" : "Your files are ready"}
        description={`To upload something else, remove ${isSingle ? "this file" : "these files"} first.`}
        className="text-center"
      />
      <div className="rounded-3xl border bg-card p-3 text-card-foreground shadow-2xl">
        <div
          role="group"
          aria-label="Uploaded file"
          className="relative flex flex-col items-center rounded-2xl bg-muted/60 px-4 py-8 text-center sm:py-10"
        >
          <CheckIcon />
          <p
            className="mt-5 font-semibold wrap-anywhere"
            title={fileNames.join("\n")}
          >
            {name}
          </p>
          {details && (
            <p className="mt-1 text-sm text-muted-foreground">
              Exported {formatExportDate(details.date)}
            </p>
          )}
          <button
            type="button"
            aria-label={`Remove ${name}`}
            title={isSingle ? "Remove file" : "Remove files"}
            disabled={isRemoving}
            onClick={() => void handleRemove()}
            className="absolute top-1 right-1 grid size-11 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-danger hover:text-danger-foreground disabled:pointer-events-none disabled:opacity-50"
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
        </div>

        {hasError && (
          <p role="alert" className="px-3 pt-3 text-sm text-danger">
            Your upload couldn&apos;t be removed. Try again, or clear this
            site&apos;s data in your browser&apos;s settings. Clearing it also
            deletes your history.
          </p>
        )}

        <Link
          href="/categories"
          className="group mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-4 font-semibold text-primary-foreground transition-colors hover:bg-accent"
        >
          View your connections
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
    </>
  );
}

function CheckIcon() {
  return (
    <span className="grid size-14 place-items-center rounded-full bg-success/15 text-success">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-7"
      >
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}
