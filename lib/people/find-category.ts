import { CATEGORIES } from "@/lib/misc";

export type Category = (typeof CATEGORIES)[keyof typeof CATEGORIES];

/** Finds a file's entry in lib/misc.ts, if it has one. */
export function findCategory(fileName: string): Category | undefined {
  const { key } = parseFileName(fileName);
  return Object.values(CATEGORIES).find(
    ({ file_name }) => parseFileName(file_name).key === key,
  );
}

/** Splits a name such as "followers_2.json" into "followers" and 2. */
export function parseFileName(fileName: string) {
  const name = removeExtension(fileName);
  const part = /_(\d+)$/.exec(name);

  return {
    // Apostrophes can be written in different ways, so only compare letters
    // and numbers.
    key: name
      .replace(/_\d+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ""),
    part: part ? Number(part[1]) : 1,
  };
}

export function removeExtension(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "");
}
