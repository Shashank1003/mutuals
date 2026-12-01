/** Use this to compare usernames, because they aren't case-sensitive. */
export function getUsernameKey(username: string) {
  return username.toLowerCase();
}
