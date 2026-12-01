import type { ExportDetails } from "@/lib/export-details";
import type { FollowerSnapshot } from "@/lib/follower-history";
import { getUsernameKey } from "@/lib/people/get-username-key";
import type { Person } from "@/lib/people/parse-people";

/** Someone followed you on the first date, but not on the second. */
export interface UnfollowEstimate {
  lastSeen: string;
  firstMissing: string;
}

export interface PersonWithEstimate extends Person {
  /** Missing if they aren't a follower in any older export. */
  unfollowEstimate?: UnfollowEstimate;
}

/**
 * Estimates when people stopped following, and puts the most recent first.
 * Anyone without an estimate comes last. Otherwise, people stay in order.
 *
 * `people` must not be followers in the current export, and `history` must have
 * the newest export first.
 *
 * This takes O(p + f) on average, for p people and f followers in all of the
 * older exports:
 * - Each person is removed from a Set when they're found in the newest export
 *   that has them. Once it's empty, there's no need to check older exports.
 * - Each export has its own bucket. They're already in date order, so people
 *   don't need to be sorted.
 */
export function estimateUnfollows(
  people: Person[],
  current: ExportDetails,
  history: FollowerSnapshot[],
): PersonWithEstimate[] {
  // Another account's followers would give the wrong dates.
  const older = history.filter(
    ({ account, date }) => account === current.account && date < current.date,
  );
  const lastSeenIn = findLastSeen(people, older);

  const buckets = older.map((): PersonWithEstimate[] => []);
  const withoutEstimate: PersonWithEstimate[] = [];

  for (const person of people) {
    const index = lastSeenIn.get(getUsernameKey(person.username));

    if (index === undefined) {
      withoutEstimate.push(person);
    } else {
      buckets[index].push({
        ...person,
        unfollowEstimate: {
          lastSeen: older[index].date,
          // They're missing from the next export, which could be this one.
          firstMissing: index > 0 ? older[index - 1].date : current.date,
        },
      });
    }
  }

  return [...buckets, withoutEstimate].flat();
}

/** Finds the position of the newest export that has each person. */
function findLastSeen(people: Person[], older: FollowerSnapshot[]) {
  const remaining = new Set(
    people.map(({ username }) => getUsernameKey(username)),
  );
  const lastSeenIn = new Map<string, number>();

  for (const [index, { usernames }] of older.entries()) {
    for (const username of usernames) {
      if (remaining.size === 0) {
        return lastSeenIn;
      }
      if (remaining.delete(username)) {
        lastSeenIn.set(username, index);
      }
    }
  }

  return lastSeenIn;
}
