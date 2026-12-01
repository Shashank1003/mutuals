/**
 * The latest day that it currently is anywhere, which is in UTC+14. The date in
 * a file's name can be a day ahead of the date here.
 */
export function getLatestDate() {
  return new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
