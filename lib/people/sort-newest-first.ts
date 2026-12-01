import type { Person } from "./parse-people";

/**
 * Sorts people in place, with anyone who has no date at the end. People with
 * the same date stay in the same order.
 *
 * Browsers usually use TimSort, which makes use of parts that are already in
 * order. This takes O(n) if the list is already sorted in either direction, and
 * O(n log n) at worst. Sorted lists that have been joined together are merged,
 * so they're fast too.
 */
export function sortNewestFirst<T extends Pick<Person, "date">>(people: T[]) {
  return people.sort((a, b) => getTime(b) - getTime(a));
}

function getTime({ date }: Pick<Person, "date">) {
  return date?.getTime() ?? 0;
}
