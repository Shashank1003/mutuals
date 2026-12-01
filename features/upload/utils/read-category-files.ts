import type { CategoryFile } from "@/lib/category-files-storage";

import { getFileKey } from "./archive-file";
import { type ArchiveEntry, unzipEntry } from "./read-zip";

const CATEGORIES_FOLDER = "followers_and_following";

/**
 * Finds and unzips the files in the categories folder, wherever it is in the
 * archive. Files are unzipped one at a time to keep memory use low.
 */
export async function readCategoryFiles(
  archive: File,
  entries: ArchiveEntry[],
) {
  const files: CategoryFile[] = [];

  for (const [index, entry] of entries.entries()) {
    const folders = entry.path.split("/");
    const name = folders.pop() ?? entry.path;

    if (folders.includes(CATEGORIES_FOLDER) && !isSystemFile(folders, name)) {
      files.push({
        id: `${getFileKey(archive)}-${index}`,
        name,
        content: await readText(archive, entry),
      });
    }
  }

  return files;
}

/**
 * Macs add hidden files to the zips they make. Some look like Instagram's, such
 * as "._followers_1.json", but they don't have any people in them.
 */
function isSystemFile(folders: string[], name: string) {
  return folders.includes("__MACOSX") || name.startsWith(".");
}

/** Never throws, so one bad file doesn't hide the others. */
async function readText(archive: File, entry: ArchiveEntry) {
  try {
    const content = await unzipEntry(archive, entry);
    return await content.text();
  } catch (error) {
    console.warn("Couldn't unzip a file:", entry.path, error);
    return null;
  }
}
