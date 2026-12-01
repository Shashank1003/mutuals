/** Reused, because creating one for each piece of text is slow. */
const decoder = new TextDecoder("utf-8", { fatal: true });

/**
 * Repairs text from Instagram. Its exports write each UTF-8 byte as a separate
 * character, so "é" becomes "Ã©", and emoji and many alphabets are unreadable.
 */
export function fixEncoding(text: string) {
  // Most text, such as usernames and links, has nothing to repair. This check
  // is much faster than decoding it.
  if (!/[\u0080-\u00ff]/.test(text)) {
    return text;
  }

  const codes = Array.from(text, (character) => character.codePointAt(0) ?? 0);

  // A code above 255 isn't a byte, so this text is already correct.
  if (codes.some((code) => code > 0xff)) {
    return text;
  }

  try {
    return decoder.decode(new Uint8Array(codes));
  } catch {
    // It isn't UTF-8, so this text is already correct too.
    return text;
  }
}
