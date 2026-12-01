import { getUsernameKey } from "@/lib/people/get-username-key";

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/**
 * Picks a hue from 0 to 359. The same username always gets the same one, so
 * there's nothing to save. Different usernames can share a hue.
 *
 * This is the FNV-1a hash, which goes through the text once, then the final
 * step of MurmurHash3. Without that step, similar usernames, such as "user1" and
 * "user3", often get almost the same hue.
 */
export function getAvatarHue(username: string) {
  const key = getUsernameKey(username);
  let hash = FNV_OFFSET;

  for (let index = 0; index < key.length; index += 1) {
    hash = Math.imul(hash ^ key.charCodeAt(index), FNV_PRIME);
  }

  // `>>> 0` makes the hash positive.
  return (mix(hash) >>> 0) % 360;
}

/** Spreads small differences across the whole hash. */
function mix(hash: number) {
  let mixed = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35);
  return mixed ^ (mixed >>> 16);
}
