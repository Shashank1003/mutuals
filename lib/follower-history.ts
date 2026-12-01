/*
 * Saves who followed an account on the date of each export. Instagram doesn't
 * say when someone unfollowed, so comparing these is how it's estimated.
 *
 * This is separate from the current upload, which is replaced each time. Like
 * that, it's only saved in this browser. See category-files-storage.ts.
 */

import type { CategoryFile } from "./category-files-storage";
import { type ExportDetails, isExportDate } from "./export-details";
import { CATEGORIES } from "./misc";
import { getUsernameKey } from "./people/get-username-key";
import { readCategory } from "./people/read-category";

export interface FollowerSnapshot extends ExportDetails {
  /** As returned by `getUsernameKey`, without duplicates. */
  usernames: string[];
}

/** Change the version if `FollowerSnapshot` changes. */
const CACHE_NAME = "follower-history-v1";

/** Only identifies the saved data. It's never requested from the server. */
const CACHE_KEY = "/saved-follower-history";

/** Returns `null` if the export's followers are missing or can't be read. */
export function createSnapshot(
  files: CategoryFile[],
  { account, date }: ExportDetails,
): FollowerSnapshot | null {
  const followers = readCategory(files, CATEGORIES.FOLLOWERS);

  if (followers.status === "error") {
    return null;
  }

  const usernames = new Set(
    followers.people.map(({ username }) => getUsernameKey(username)),
  );
  // Some people only have a name, so they can't be matched.
  usernames.delete("");

  return { account, date, usernames: [...usernames] };
}

/** Adds a snapshot, replacing any from the same export. Newest first. */
export function addSnapshot(
  history: FollowerSnapshot[],
  snapshot: FollowerSnapshot,
) {
  return [...removeSnapshot(history, snapshot), snapshot].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
}

export function removeSnapshot(
  history: FollowerSnapshot[],
  details: ExportDetails,
) {
  return history.filter((snapshot) => !isSameExport(snapshot, details));
}

export function isSameExport(a: ExportDetails, b: ExportDetails) {
  return a.account === b.account && a.date === b.date;
}

/**
 * Throws if the history can't be read. That's different from it being empty,
 * because saving over a history that can't be read would delete it.
 */
export async function loadHistory(): Promise<FollowerSnapshot[]> {
  const cache = await caches.open(CACHE_NAME);
  const response = await cache.match(CACHE_KEY);

  if (!response) {
    return [];
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data) || !data.every(isSnapshot)) {
    throw new Error("The saved history isn't in the expected format.");
  }

  return data;
}

/**
 * Changes the saved history. The lock makes changes happen one at a time, even
 * in different tabs, so none are lost. If this fails, the change is made to
 * `current` instead, which lasts until the page is refreshed.
 */
export async function updateHistory(
  current: FollowerSnapshot[],
  update: (history: FollowerSnapshot[]) => FollowerSnapshot[],
) {
  try {
    return await navigator.locks.request(CACHE_NAME, async () => {
      const history = update(await loadHistory());
      const cache = await caches.open(CACHE_NAME);
      await cache.put(CACHE_KEY, Response.json(history));
      return { history, isHistorySaved: true };
    });
  } catch (error) {
    console.warn("Couldn't save the history:", error);
    return { history: update(current), isHistorySaved: false };
  }
}

/** Deletes the history, even if it can't be read. Returns whether it worked. */
export async function deleteHistory() {
  try {
    await navigator.locks.request(CACHE_NAME, () => caches.delete(CACHE_NAME));
    return true;
  } catch (error) {
    console.warn("Couldn't delete the history:", error);
    return false;
  }
}

function isSnapshot(data: unknown): data is FollowerSnapshot {
  return (
    typeof data === "object" &&
    data !== null &&
    "account" in data &&
    typeof data.account === "string" &&
    "date" in data &&
    typeof data.date === "string" &&
    isExportDate(data.date) &&
    "usernames" in data &&
    Array.isArray(data.usernames) &&
    data.usernames.every((username) => typeof username === "string")
  );
}
