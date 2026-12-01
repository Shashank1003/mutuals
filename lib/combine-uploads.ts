import type { CategoryFile, Upload } from "./category-files-storage";
import { detectExportDetails, formatExportDate } from "./export-details";
import { parseFileName } from "./people/find-category";

type CombineResult =
  { status: "success"; upload: Upload } | { status: "error"; message: string };

/**
 * Adds another part of the same export. Mixing different exports would give
 * wrong results that still look right, so this rejects anything that doesn't
 * match. It can't compare the account or date if a part has been renamed.
 */
export function combineUploads(current: Upload, part: Upload): CombineResult {
  const [partName] = part.fileNames;
  const mismatch = findMismatch(current.fileNames, partName);

  if (mismatch) {
    return { status: "error", message: mismatch };
  }

  const currentFiles = groupByKey(current.categoryFiles);
  const replaced = new Set<CategoryFile>();
  const added: CategoryFile[] = [];

  for (const file of part.categoryFiles) {
    const matches = currentFiles.get(getKey(file)) ?? [];
    const readable = matches.filter(({ content }) => content !== null);

    if (matches.length === 0) {
      added.push(file);
    } else if (file.content !== null && readable.length === 0) {
      // The other copy couldn't be unzipped, but this one could.
      matches.forEach((match) => replaced.add(match));
      added.push(file);
    } else if (
      file.content !== null &&
      !readable.some(({ content }) => content === file.content)
    ) {
      return {
        status: "error",
        message: `“${partName}” wasn't added, because its ${file.name} is different from the one you already have. It's probably from another export.`,
      };
    }
  }

  if (added.length === 0) {
    return {
      status: "error",
      message: `Nothing new was found in “${partName}”. You already have its files.`,
    };
  }

  return {
    status: "success",
    upload: {
      fileNames: [...new Set([...current.fileNames, partName])],
      categoryFiles: [
        ...current.categoryFiles.filter((file) => !replaced.has(file)),
        ...added,
      ],
      details: part.details ?? current.details,
    },
  };
}

/** Compares the accounts and dates in the archives' names, if they're there. */
function findMismatch(currentNames: string[], partName: string) {
  const part = detectExportDetails(partName);

  for (const name of currentNames) {
    const current = detectExportDetails(name);

    if (part && current && part.account !== current.account) {
      return `“${partName}” wasn't added, because it's from @${part.account}. You're adding to an export from @${current.account}.`;
    }
    if (part && current && part.date !== current.date) {
      return `“${partName}” wasn't added, because it's from ${formatExportDate(part.date)}. You're adding to an export from ${formatExportDate(current.date)}.`;
    }
  }

  return null;
}

function groupByKey(files: CategoryFile[]) {
  const byKey = new Map<string, CategoryFile[]>();

  for (const file of files) {
    const key = getKey(file);
    byKey.set(key, [...(byKey.get(key) ?? []), file]);
  }

  return byKey;
}

/** The same for "following.json" and "following_1.json". */
function getKey({ name }: CategoryFile) {
  const { key, part } = parseFileName(name);
  // Names in other alphabets have no key, so use the whole name.
  return key ? `${key} ${part}` : name;
}
