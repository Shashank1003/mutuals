import { useRef, useState } from "react";

import { isArchiveFile } from "../utils/archive-file";

/**
 * Manages the selected archive. There's only ever one, so choosing another
 * replaces it. If the new one isn't allowed, the current one is kept.
 */
export function useArchiveFile() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latestSelection = useRef(0);

  /** Returns whether the file was selected. */
  async function selectFile(selected: File) {
    latestSelection.current += 1;
    const selection = latestSelection.current;
    const isValid = await isArchiveFile(selected);

    // Another file was chosen, or this one was removed, during the check.
    if (selection !== latestSelection.current) {
      return false;
    }

    if (!isValid) {
      setError(`“${selected.name}” isn't a valid .zip file.`);
      return false;
    }

    setFile(selected);
    setError(null);
    return true;
  }

  function rejectMultiple() {
    latestSelection.current += 1;
    setError("You can only upload one file. Drop a single .zip file.");
  }

  function removeFile() {
    latestSelection.current += 1;
    setFile(null);
    setError(null);
  }

  return { file, error, selectFile, rejectMultiple, removeFile };
}
