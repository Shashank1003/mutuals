export const ARCHIVE_EXTENSION = ".zip";

/** Bytes that identify a ZIP. A file must start with one of these. */
const ZIP_SIGNATURES = [
  // Normal, empty and split archives.
  [0x50, 0x4b, 0x03, 0x04],
  [0x50, 0x4b, 0x05, 0x06],
  [0x50, 0x4b, 0x07, 0x08],
];
const SIGNATURE_LENGTH = 4;

/**
 * Checks that a file is named .zip and that its contents match, so renaming
 * another type of file isn't enough. This doesn't check that the archive can be
 * opened, so the server must still validate it.
 */
export async function isArchiveFile(file: File) {
  if (!file.name.toLowerCase().endsWith(ARCHIVE_EXTENSION)) {
    return false;
  }

  try {
    const bytes = new Uint8Array(
      await file.slice(0, SIGNATURE_LENGTH).arrayBuffer(),
    );
    return ZIP_SIGNATURES.some((signature) =>
      signature.every((byte, index) => bytes[index] === byte),
    );
  } catch {
    // The file can't be read. For example, it's a folder or has been deleted.
    return false;
  }
}

/** Identifies an archive, so files from different ones have different IDs. */
export function getFileKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}
