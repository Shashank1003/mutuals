import type { SyntheticEvent } from "react";

import { useArchiveContents } from "./use-archive-contents";
import { useArchiveFile } from "./use-archive-file";

/** Everything the upload form needs. A part is added to the current upload. */
export function useUploadForm(isPart: boolean) {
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

  return {
    file,
    message,
    /** Only used by "What's inside", which is turned off. */
    visibleResult,
    /** Stays true until the next page has opened. */
    isReading,
    selectFile,
    rejectMultiple,
    removeFile,
    handleSubmit,
  };
}
