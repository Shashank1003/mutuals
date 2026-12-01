import type { ArchiveEntry } from "./read-zip";

export interface FileNode extends ArchiveEntry {
  /** Unique, because an archive can contain the same path twice. */
  id: number;
  name: string;
}

export interface FolderNode {
  name: string;
  folders: Map<string, FolderNode>;
  files: FileNode[];
  /** Totals for everything inside, including subfolders. */
  fileCount: number;
  size: number;
}

/** Groups a flat list of files into folders. */
export function buildTree(entries: ArchiveEntry[]) {
  const root = createFolder("");

  entries.forEach((entry, id) => {
    const parts = entry.path.split("/");
    const name = parts.pop() ?? entry.path;
    let folder = root;
    addToTotals(folder, entry.size);

    for (const part of parts) {
      let child = folder.folders.get(part);

      if (!child) {
        child = createFolder(part);
        folder.folders.set(part, child);
      }

      folder = child;
      addToTotals(folder, entry.size);
    }

    folder.files.push({ ...entry, id, name });
  });

  return root;
}

function createFolder(name: string): FolderNode {
  return { name, folders: new Map(), files: [], fileCount: 0, size: 0 };
}

function addToTotals(folder: FolderNode, size: number) {
  folder.fileCount += 1;
  folder.size += size;
}
