import { type ChangeEvent, type DragEvent, useState } from "react";

import { cn } from "@/lib/cn";

import { ARCHIVE_EXTENSION } from "../utils/archive-file";

interface FileDropzoneProps {
  onSelect: (file: File) => void;
  /** Called when several files are dropped at once. */
  onMultiple: () => void;
}

/**
 * An invisible file input covers the whole area, so the browser handles clicks,
 * keyboard access and drag and drop. `accept` is only a hint to the browser, so
 * `onSelect` must check the file.
 */
export function FileDropzone({ onSelect, onMultiple }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    // Clear the input so a removed file can be chosen again.
    event.target.value = "";

    if (selected) {
      onSelect(selected);
    }
  }

  /** Browsers differ here. For example, some would only use the first file. */
  function handleDrop(event: DragEvent<HTMLInputElement>) {
    setIsDragging(false);

    if (event.dataTransfer.files.length > 1) {
      event.preventDefault();
      onMultiple();
    }
  }

  return (
    <div
      className={cn(
        "group relative flex flex-col items-center rounded-2xl border border-dashed border-muted-foreground/50 px-4 py-8 text-center transition-colors sm:px-6 sm:py-10",
        "has-disabled:pointer-events-none has-disabled:opacity-50",
        "focus-within:border-ring hover:border-primary/60 hover:bg-muted/40",
        isDragging && "border-primary bg-primary/10",
      )}
    >
      <UploadIcon />
      <span className="mt-5 inline-flex min-h-11 items-center rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-colors group-hover:bg-accent group-has-focus-visible:outline-2 group-has-focus-visible:outline-offset-2 group-has-focus-visible:outline-ring">
        Choose file
      </span>
      <span id="upload-hint" className="mt-3 text-sm text-muted-foreground">
        or drag and drop it here
        <span className="mt-1 block text-xs text-balance">
          {ARCHIVE_EXTENSION}
        </span>
      </span>
      <input
        type="file"
        accept={ARCHIVE_EXTENSION}
        aria-label="Choose file"
        aria-describedby="upload-hint"
        onChange={handleChange}
        onDragEnter={() => setIsDragging(true)}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className="absolute inset-0 size-full cursor-pointer opacity-0 file:cursor-pointer"
      />
    </div>
  );
}

function UploadIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-9 text-primary"
    >
      <path d="M12 15V4m0 0L7.5 8.5M12 4l4.5 4.5M4 15v2.5A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V15" />
    </svg>
  );
}
