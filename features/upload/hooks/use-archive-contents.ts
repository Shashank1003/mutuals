import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { useCategoryFiles } from "@/components/category-files-provider";
import { detectExportDetails } from "@/lib/export-details";

import { buildTree, type FolderNode } from "../utils/build-tree";
import { getLatestDate } from "../utils/get-latest-date";
import { readCategoryFiles } from "../utils/read-category-files";
import { type ArchiveEntry, ArchiveError, readZip } from "../utils/read-zip";

export type ArchiveResult =
  | {
      file: File;
      status: "success";
      entries: ArchiveEntry[];
      root: FolderNode;
    }
  | { file: File; status: "error"; message: string };

/**
 * Reads an archive, then opens the connections page. A part is added to the
 * current upload instead of replacing it. Everything stays in the browser.
 */
export function useArchiveContents(isPart: boolean) {
  const router = useRouter();
  const { addUpload, addPart } = useCategoryFiles();
  const [result, setResult] = useState<ArchiveResult | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [isOpening, startOpening] = useTransition();

  /** Calls `onUpload` once the file has been uploaded. */
  async function readArchive(file: File, onUpload: () => void) {
    setIsReading(true);

    const newResult = await getResult(file);
    // If there's an error, stay on this page so that it's visible.
    const message =
      newResult.status === "success"
        ? await upload(file, newResult.entries)
        : newResult.message;

    if (message === null) {
      setResult(newResult);
      onUpload();
      startOpening(() => router.push("/categories"));
    } else {
      setResult({ file, status: "error", message });
    }

    setIsReading(false);
  }

  /** Returns a message to show if it isn't uploaded, or `null` if it is. */
  async function upload(file: File, entries: ArchiveEntry[]) {
    const categoryFiles = await readCategoryFiles(file, entries);

    // Some parts of a split export only have other things, such as photos.
    // Don't let them replace the current upload.
    if (categoryFiles.length === 0) {
      return `“${file.name}” doesn't have a followers_and_following folder with files in it. If Instagram sent you several .zip files, try another one.`;
    }

    const newUpload = {
      fileNames: [file.name],
      categoryFiles,
      details: getDetails(file),
    };

    // Wait for the files to be saved, so it's safe to refresh the next page.
    if (isPart) {
      return addPart(newUpload);
    }

    await addUpload(newUpload);
    return null;
  }

  // It isn't finished until the next page has opened.
  return { result, isReading: isReading || isOpening, readArchive };
}

/** Ignores future dates, because every later export would look older. */
function getDetails({ name }: File) {
  const details = detectExportDetails(name);
  return details && details.date <= getLatestDate() ? details : null;
}

/** Never throws, so a bad archive's error can be shown. */
async function getResult(file: File): Promise<ArchiveResult> {
  try {
    const entries = await readZip(file);
    return { file, status: "success", entries, root: buildTree(entries) };
  } catch (error) {
    return {
      file,
      status: "error",
      message:
        error instanceof ArchiveError
          ? error.message
          : "This file couldn't be read. Remove it, then add it again.",
    };
  }
}
