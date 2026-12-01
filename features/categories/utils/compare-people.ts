import { getUsernameKey } from "@/lib/people/get-username-key";
import type { Person } from "@/lib/people/parse-people";

/**
 * Finds the people who are only in one of the lists. Each list is stored in a
 * Map, which finds a username in constant time on average. The time this takes
 * grows with the total number of people, O(n + m). Searching one list for each
 * person in the other would be O(n × m).
 */
export function comparePeople(followers: Person[], following: Person[]) {
  const followersByUsername = groupByUsername(followers);
  const followingByUsername = groupByUsername(following);

  return {
    fans: getMissing(followersByUsername, followingByUsername),
    notFollowingBack: getMissing(followingByUsername, followersByUsername),
  };
}

/**
 * Keeps the first of any duplicates, and the order that people are in. If the
 * newest are first, the results are too, without sorting them again.
 */
function groupByUsername(people: Person[]) {
  const byUsername = new Map<string, Person>();

  for (const person of people) {
    const key = getUsernameKey(person.username);

    // People without a username can't be matched.
    if (key && !byUsername.has(key)) {
      byUsername.set(key, person);
    }
  }

  return byUsername;
}

/** Gets the people in `source` who aren't in `other`. */
function getMissing(source: Map<string, Person>, other: Map<string, Person>) {
  const missing: Person[] = [];

  for (const [key, person] of source) {
    if (!other.has(key)) {
      // People can come from several files, so they need new IDs.
      missing.push({ ...person, id: missing.length });
    }
  }

  return missing;
}
