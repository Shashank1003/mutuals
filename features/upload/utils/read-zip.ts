/*
 * Lists the files in a ZIP, and unzips them one at a time. A ZIP keeps a list of
 * its files (the "central directory") near the end, so listing them only reads
 * that part. This keeps memory use low, even for archives of several GB.
 *
 * Format: https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT
 */

export interface ArchiveEntry {
  /** The full path inside the archive. Only display it: it can't be trusted. */
  path: string;
  /** The unzipped size in bytes, as recorded in the archive. */
  size: number;
  /** The size in bytes inside the archive. */
  compressedSize: number;
  /** How the file is compressed. See `unzipEntry`. */
  method: number;
  isEncrypted: boolean;
  /** Where the file's own header starts. Its data comes after that. */
  headerOffset: number;
}

/** An error with a message that can be shown to the user. */
export class ArchiveError extends Error {}

const END_SIGNATURE = 0x06054b50;
const END_LENGTH = 22;
const ZIP64_LOCATOR_SIGNATURE = 0x07064b50;
const ZIP64_LOCATOR_LENGTH = 20;
const ZIP64_END_SIGNATURE = 0x06064b50;
const ZIP64_END_LENGTH = 56;
const ENTRY_SIGNATURE = 0x02014b50;
const ENTRY_LENGTH = 46;
const ZIP64_EXTRA_ID = 0x0001;
const FILE_HEADER_SIGNATURE = 0x04034b50;
const FILE_HEADER_LENGTH = 30;

const ENCRYPTED_FLAG = 0x0001;
const METHOD_STORED = 0;
const METHOD_DEFLATE = 8;

// These values mean that the real value is in a ZIP64 record.
const MAX_16 = 0xffff;
const MAX_32 = 0xffffffff;

/** Stops a faulty archive from using too much memory. */
const MAX_DIRECTORY_SIZE = 64 * 1024 * 1024;

interface Directory {
  offset: number;
  size: number;
  entryCount: number;
}

export async function readZip(file: File): Promise<ArchiveEntry[]> {
  try {
    const directory = await findDirectory(file);

    if (directory.size > MAX_DIRECTORY_SIZE) {
      throw new ArchiveError("This file contains too many files to list.");
    }

    const view = await readBytes(file, directory.offset, directory.size);
    return parseEntries(view, directory.entryCount);
  } catch (error) {
    // DataView throws a RangeError when a record is cut short.
    if (error instanceof RangeError) {
      throw damaged();
    }
    throw error;
  }
}

/** Unzips one file. Files that aren't compressed aren't loaded into memory. */
export async function unzipEntry(
  file: File,
  entry: ArchiveEntry,
): Promise<Blob> {
  if (entry.isEncrypted) {
    throw new ArchiveError("This file is password-protected.");
  }

  const header = await readBytes(file, entry.headerOffset, FILE_HEADER_LENGTH);

  if (header.getUint32(0, true) !== FILE_HEADER_SIGNATURE) {
    throw damaged();
  }

  // These lengths can differ from the ones in the central directory.
  const start =
    entry.headerOffset +
    FILE_HEADER_LENGTH +
    header.getUint16(26, true) +
    header.getUint16(28, true);
  const end = start + entry.compressedSize;

  if (end > file.size) {
    throw damaged();
  }

  const data = file.slice(start, end);
  let content: Blob;

  if (entry.method === METHOD_STORED) {
    content = data;
  } else if (entry.method === METHOD_DEFLATE) {
    try {
      content = await new Response(
        data.stream().pipeThrough(new DecompressionStream("deflate-raw")),
      ).blob();
    } catch {
      // The browser's own error is misleading, such as "Failed to fetch".
      throw damaged();
    }
  } else {
    throw new ArchiveError("This file's compression type isn't supported.");
  }

  if (content.size !== entry.size) {
    throw damaged();
  }

  return content;
}

async function findDirectory(file: File): Promise<Directory> {
  // The end record comes last, followed only by an optional comment.
  const tailStart = Math.max(
    0,
    file.size - END_LENGTH - MAX_16 - ZIP64_LOCATOR_LENGTH,
  );
  const tail = await readBytes(file, tailStart, file.size - tailStart);
  const end = findEndRecord(tail);

  const directory = {
    entryCount: tail.getUint16(end + 10, true),
    size: tail.getUint32(end + 12, true),
    offset: tail.getUint32(end + 16, true),
  };

  const locator = end - ZIP64_LOCATOR_LENGTH;
  const needsZip64 =
    directory.entryCount === MAX_16 ||
    directory.size === MAX_32 ||
    directory.offset === MAX_32;

  if (
    !needsZip64 ||
    locator < 0 ||
    tail.getUint32(locator, true) !== ZIP64_LOCATOR_SIGNATURE
  ) {
    return directory;
  }

  const zip64 = await readBytes(
    file,
    readUint64(tail, locator + 8),
    ZIP64_END_LENGTH,
  );

  if (zip64.getUint32(0, true) !== ZIP64_END_SIGNATURE) {
    throw damaged();
  }

  return {
    entryCount: readUint64(zip64, 32),
    size: readUint64(zip64, 40),
    offset: readUint64(zip64, 48),
  };
}

function findEndRecord(tail: DataView) {
  for (let index = tail.byteLength - END_LENGTH; index >= 0; index -= 1) {
    // The comment must reach the end of the file. This skips a signature that
    // only appears by chance.
    if (
      tail.getUint32(index, true) === END_SIGNATURE &&
      index + END_LENGTH + tail.getUint16(index + 20, true) === tail.byteLength
    ) {
      return index;
    }
  }

  throw damaged();
}

function parseEntries(view: DataView, entryCount: number) {
  const entries: ArchiveEntry[] = [];
  const decoder = new TextDecoder();
  let offset = 0;

  for (let index = 0; index < entryCount; index += 1) {
    if (view.getUint32(offset, true) !== ENTRY_SIGNATURE) {
      throw damaged();
    }

    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const nameStart = offset + ENTRY_LENGTH;
    const extraStart = nameStart + nameLength;
    const next = extraStart + extraLength + commentLength;

    if (next > view.byteLength) {
      throw damaged();
    }

    const path = decoder.decode(
      new Uint8Array(view.buffer, view.byteOffset + nameStart, nameLength),
    );
    // A path ending in "/" is a folder.
    if (!path.endsWith("/")) {
      entries.push({
        path,
        ...readSizes(view, offset, extraStart, extraStart + extraLength),
        method: view.getUint16(offset + 10, true),
        isEncrypted: (view.getUint16(offset + 8, true) & ENCRYPTED_FLAG) !== 0,
      });
    }

    offset = next;
  }

  return entries;
}

/** Reads an entry's sizes and position, using its ZIP64 values if needed. */
function readSizes(
  view: DataView,
  entryOffset: number,
  extraStart: number,
  extraEnd: number,
) {
  const zip64 = findZip64Values(view, extraStart, extraEnd);

  function read(fieldOffset: number) {
    const value = view.getUint32(entryOffset + fieldOffset, true);

    // If there's no ZIP64 value, this really is the value.
    if (value !== MAX_32 || zip64.start + 8 > zip64.end) {
      return value;
    }

    zip64.start += 8;
    return readUint64(view, zip64.start - 8);
  }

  // ZIP64 only stores the values that need it, always in this order.
  const size = read(24);
  const compressedSize = read(20);
  const headerOffset = read(42);

  return { size, compressedSize, headerOffset };
}

/** Returns an empty range if there are no ZIP64 values. */
function findZip64Values(view: DataView, start: number, end: number) {
  let offset = start;

  while (offset + 4 <= end) {
    const id = view.getUint16(offset, true);
    const next = offset + 4 + view.getUint16(offset + 2, true);

    if (id === ZIP64_EXTRA_ID && next <= end) {
      return { start: offset + 4, end: next };
    }

    offset = next;
  }

  return { start: end, end };
}

async function readBytes(file: File, offset: number, length: number) {
  if (offset + length > file.size) {
    throw damaged();
  }

  return new DataView(await file.slice(offset, offset + length).arrayBuffer());
}

function readUint64(view: DataView, offset: number) {
  const value = Number(view.getBigUint64(offset, true));

  if (!Number.isSafeInteger(value)) {
    throw damaged();
  }

  return value;
}

function damaged() {
  return new ArchiveError("This file is damaged, incomplete or unsupported.");
}
