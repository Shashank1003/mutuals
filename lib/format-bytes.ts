const UNITS = ["B", "KB", "MB", "GB"];

/** Formats a file size for display, e.g. 1536 becomes "1.5 KB". */
export function formatBytes(bytes: number) {
  let value = bytes;
  let unit = 0;

  // Compare the rounded value, so 1,048,575 bytes is "1 MB", not "1024 KB".
  while (Math.round(value * 10) / 10 >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }

  return `${Math.round(value * 10) / 10} ${UNITS[unit]}`;
}
