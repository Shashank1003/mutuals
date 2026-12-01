import type { CategoryFile } from "@/lib/category-files-storage";

import {
  type Category,
  findCategory,
  parseFileName,
  removeExtension,
} from "./find-category";
import type { Person } from "./parse-people";
import { type PeopleResult, readPeople } from "./read-people";
import { sortNewestFirst } from "./sort-newest-first";

/**
 * Reads everyone in a category, newest first. Long lists are split into several
 * files. Each one is already sorted, but they need sorting again once joined.
 */
export function readCategory(
  files: CategoryFile[],
  category: Category,
): PeopleResult {
  const matches = files.filter((file) => findCategory(file.name) === category);

  const missing = findMissingFile(matches, category);

  if (missing) {
    return {
      status: "error",
      message: `Your followers and following can't be compared because ${missing} is missing. If Instagram sent you several .zip files, add the other parts of this export.`,
    };
  }

  const people: Person[][] = [];

  for (const file of matches) {
    const result = readPeople(file);

    if (result.status === "error") {
      return {
        status: "error",
        message: `Your followers and following can't be compared because there's a problem with ${file.name}. ${result.message}`,
      };
    }

    people.push(result.people);
  }

  return { status: "success", people: sortNewestFirst(people.flat()) };
}

/**
 * Finds the first file that's missing. The files are numbered from 1, so having
 * followers_1.json and followers_3.json means that followers_2.json is missing.
 * If it's the last one that's missing, there's no way to tell.
 */
function findMissingFile(matches: CategoryFile[], { file_name }: Category) {
  const parts = new Set(matches.map(({ name }) => parseFileName(name).part));

  if (!parts.has(1)) {
    return file_name;
  }

  let next = 2;
  while (parts.has(next)) {
    next += 1;
  }

  const hasLaterPart = [...parts].some((part) => part > next);
  const baseName = removeExtension(file_name).replace(/_\d+$/, "");
  return hasLaterPart ? `${baseName}_${next}.json` : null;
}
