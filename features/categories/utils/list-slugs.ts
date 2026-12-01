import { CATEGORIES, COMPARISONS } from "@/lib/misc";

/** The ends of the URLs for the lists in lib/misc.ts. */
export const KNOWN_SLUGS = [
  ...Object.values(COMPARISONS).map(({ id }) => id),
  ...Object.values(CATEGORIES).map(({ display_name }) => toSlug(display_name)),
];

/** Turns "Follow requests you've received" into its URL's ending. */
export function toSlug(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // Names in other alphabets can have nothing left.
  return slug || "list";
}

/**
 * Creates a function that adds a number to any slug that's already been used,
 * because different files can have the same display name.
 */
export function createUniqueSlugs(reserved: string[]) {
  const used = new Set(reserved);

  return (name: string) => {
    const base = toSlug(name);
    let slug = base;

    for (let number = 2; used.has(slug); number += 1) {
      slug = `${base}-${number}`;
    }

    used.add(slug);
    return slug;
  };
}
