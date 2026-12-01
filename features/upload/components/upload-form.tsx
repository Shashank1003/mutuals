"use client";

import { useUploadForm } from "../hooks/use-upload-form";
// Uncomment this to show "What's inside" again, along with the part below.
// import { ArchiveContents } from "./archive-contents";
import { FileDropzone } from "./file-dropzone";
import { SelectedFile } from "./selected-file";

interface UploadFormProps {
  /** Adds to the current upload, instead of replacing it. */
  isPart?: boolean;
}

export function UploadForm({ isPart = false }: UploadFormProps) {
  return <UploadFormView {...useUploadForm(isPart)} />;
}

/** For components that need to know what the form is doing. */
export function UploadFormView({
  file,
  message,
  isReading,
  selectFile,
  rejectMultiple,
  removeFile,
  handleSubmit,
}: ReturnType<typeof useUploadForm>) {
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
