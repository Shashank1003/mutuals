"use client";

import type { SyntheticEvent } from "react";

import { useArchiveContents } from "../hooks/use-archive-contents";
import { useArchiveFile } from "../hooks/use-archive-file";
// Uncomment this to show "What's inside" again, along with the part below.
// import { ArchiveContents } from "./archive-contents";
import { FileDropzone } from "./file-dropzone";
import { SelectedFile } from "./selected-file";

interface UploadFormProps {
  /** Adds to the current upload, instead of replacing it. */
  isPart?: boolean;
}

export function UploadForm({ isPart = false }: UploadFormProps) {
  const { file, error, selectFile, rejectMultiple, removeFile } =
    useArchiveFile();
  const { result, isReading, readArchive } = useArchiveContents(isPart);

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();

    if (file) {
      // Next.js keeps this page while it's hidden, so clear the file. Otherwise,
      // it would still be selected next time.
      void readArchive(file, removeFile);
    }
  }

  // Hide the result if its file has been removed or replaced.
  const visibleResult = result?.file === file ? result : null;
  const message =
    error ?? (visibleResult?.status === "error" ? visibleResult.message : null);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border bg-card p-3 text-card-foreground shadow-2xl"
    >
      {/* Stops the file from being changed while it's being read. */}
      <fieldset disabled={isReading} className="min-w-0">
        <FileDropzone
          onSelect={(selected) => void selectFile(selected)}
          onMultiple={rejectMultiple}
        />

        {message && (
          <p
            role="alert"
            className="px-3 pt-3 text-sm wrap-anywhere text-danger"
          >
            {message}
          </p>
        )}

        {file && <SelectedFile file={file} onRemove={removeFile} />}
      </fieldset>

      <button
        type="submit"
        disabled={!file || isReading}
        className="mt-3 h-12 w-full cursor-pointer rounded-2xl bg-primary font-semibold text-primary-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
      >
        {isReading ? "Reading file…" : "Submit"}
      </button>

      {/* "What's inside" is turned off, because it only appeared briefly
          before the next page opened.
      <p role="status" className="sr-only">
        {visibleResult?.status === "success" &&
          !isReading &&
          "The result is shown below."}
      </p>
      {visibleResult?.status === "success" && (
        <ArchiveContents result={visibleResult} />
      )}
      */}
    </form>
  );
}
