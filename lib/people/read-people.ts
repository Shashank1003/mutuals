import type { CategoryFile } from "@/lib/category-files-storage";

import { parsePeople, PeopleFileError, type Person } from "./parse-people";

export type PeopleResult =
  | { status: "success"; people: Person[] }
  | { status: "error"; message: string };

/**
 * Remembers each file's result, so comparing lists and opening them only reads
 * each file once. A WeakMap lets the browser free the memory once a file has
 * been replaced.
 */
const results = new WeakMap<CategoryFile, PeopleResult>();

/** Reads the people in a file, or gets a message to show if that fails. */
export function readPeople(file: CategoryFile): PeopleResult {
  let result = results.get(file);

  if (!result) {
    result = parseFile(file);
    results.set(file, result);
  }

  return result;
}

function parseFile({ content }: CategoryFile): PeopleResult {
  if (content === null) {
    return {
      status: "error",
      message:
        "This file couldn't be opened. It may be damaged or password-protected. Try uploading it again.",
    };
  }

  try {
    return { status: "success", people: parsePeople(content) };
  } catch (error) {
    if (error instanceof PeopleFileError) {
      return { status: "error", message: error.message };
    }
    throw error;
  }
}
