/*
 * Saves the current upload in this browser, so it's still there after a
 * refresh. This uses Cache Storage because localStorage only holds about 5 MB
 * and blocks the page while it's used. Nothing is sent to a server.
 *
 * Cache Storage needs HTTPS, except on localhost.
 */

import { type ExportDetails, isExportDate } from "./export-details";

export interface CategoryFile {
  /** Unique, because different archives can contain the same file name. */
  id: string;
  name: string;
  /** The file's text, or `null` if it couldn't be unzipped. */
  content: string | null;
}

export interface Upload {
  /** The archives' names. There's more than one if the export was split. */
  fileNames: string[];
  categoryFiles: CategoryFile[];
  /** `null` if they weren't given, so the upload isn't in the history. */
  details: ExportDetails | null;
}

/** Older versions saved the names differently, or not at all. */
type SavedUpload = Omit<Upload, "fileNames">;

/**
 * Change the version if `Upload` changes, so old data isn't used,
 * unless `loadUpload` can still read it.
 */
const CACHE_NAME = "category-files-v1";

/** Only identifies the saved data. It's never requested from the server. */
const CACHE_KEY = "/saved-category-files";

/** Returns `null` if there's no saved upload, or if it can't be read. */
export async function loadUpload(): Promise<Upload | null> {
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await cache.match(CACHE_KEY);
    const data: unknown = await response?.json();

    // Uploads saved before history was added are only a list of files.
    if (isCategoryFiles(data)) {
      return {
        fileNames: [getArchiveName(data)],
        categoryFiles: data,
        details: null,
      };
    }

    return isSavedUpload(data)
      ? {
          fileNames: readFileNames(data),
          categoryFiles: data.categoryFiles,
          details: data.details,
        }
      : null;
  } catch (error) {
    console.warn("Couldn't load the saved upload:", error);
    return null;
  }
}

/** Replaces the saved upload. Returns whether it was saved. */
export async function saveUpload(upload: Upload) {
  try {
    // If saving fails, this stops a refresh from bringing back an old upload.
    await caches.delete(CACHE_NAME);

    const cache = await caches.open(CACHE_NAME);
    await cache.put(CACHE_KEY, Response.json(upload));
    return true;
  } catch (error) {
    console.warn("Couldn't save the upload:", error);
    return false;
  }
}

/** Deletes the saved upload. Returns whether it's gone. */
export async function deleteUpload() {
  try {
    await caches.delete(CACHE_NAME);
    return true;
  } catch (error) {
    console.warn("Couldn't delete the saved upload:", error);
    return false;
  }
}

function readFileNames(data: SavedUpload): string[] {
  if (
    "fileNames" in data &&
    Array.isArray(data.fileNames) &&
    data.fileNames.length > 0 &&
    data.fileNames.every((name) => typeof name === "string")
  ) {
    return data.fileNames;
  }

  // There could only be one name before split exports could be combined.
  return "fileName" in data && typeof data.fileName === "string"
    ? [data.fileName]
    : [getArchiveName(data.categoryFiles)];
}

/** Each file's ID is the archive's name followed by three numbers. */
function getArchiveName(files: CategoryFile[]) {
  const match = /^(.+)-\d+-\d+-\d+$/.exec(files.at(0)?.id ?? "");
  return match ? match[1] : "Your .zip file";
}

function isSavedUpload(data: unknown): data is SavedUpload {
  return (
    typeof data === "object" &&
    data !== null &&
    "categoryFiles" in data &&
    isCategoryFiles(data.categoryFiles) &&
    "details" in data &&
    (data.details === null || isExportDetails(data.details))
  );
}

function isExportDetails(data: unknown): data is ExportDetails {
  return (
    typeof data === "object" &&
    data !== null &&
    "account" in data &&
    typeof data.account === "string" &&
    "date" in data &&
    typeof data.date === "string" &&
    isExportDate(data.date)
  );
}

function isCategoryFiles(data: unknown): data is CategoryFile[] {
  return Array.isArray(data) && data.every(isCategoryFile);
}

function isCategoryFile(data: unknown): data is CategoryFile {
  return (
    typeof data === "object" &&
    data !== null &&
    "id" in data &&
    typeof data.id === "string" &&
    "name" in data &&
    typeof data.name === "string" &&
    "content" in data &&
    (typeof data.content === "string" || data.content === null)
  );
}
