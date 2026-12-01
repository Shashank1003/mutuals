import { useState } from "react";

import { SectionHeading } from "@/components/headings";
import { formatBytes } from "@/lib/format-bytes";

import type { ArchiveResult } from "../hooks/use-archive-contents";
import type { FolderNode } from "../utils/build-tree";

interface ArchiveContentsProps {
  result: Extract<ArchiveResult, { status: "success" }>;
}

/** Shows the folders and files inside the archive. */
export function ArchiveContents({ result }: ArchiveContentsProps) {
  return (
    <section aria-labelledby="contents-heading" className="mt-10 sm:mt-12">
      <SectionHeading id="contents-heading" className="px-3">
        What&apos;s inside
      </SectionHeading>
      <div className="mt-4 rounded-2xl bg-muted p-3 sm:p-4">
        <h3 className="text-sm font-medium wrap-anywhere">
          {result.file.name}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {describeFolder(result.root)}
        </p>
        {result.root.fileCount > 0 && (
          <div className="mt-3 max-h-96 overflow-y-auto">
            <FolderItems folder={result.root} />
          </div>
        )}
      </div>
    </section>
  );
}

function FolderItems({ folder }: { folder: FolderNode }) {
  return (
    <ul className="space-y-1">
      {[...folder.folders.values()].map((child) => (
        <Folder key={child.name} folder={child} />
      ))}
      {folder.files.map((file) => (
        <li
          key={file.id}
          className="flex items-baseline justify-between gap-3 px-2 py-1 text-sm"
        >
          <span className="min-w-0 wrap-anywhere">{file.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {formatBytes(file.size)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Only shows its contents when open, so large archives stay fast. */
function Folder({ folder }: { folder: FolderNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <li>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="flex min-h-11 w-full cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-left -outline-offset-2 transition-colors hover:bg-card"
      >
        <span aria-hidden="true" className="w-3 shrink-0 text-primary">
          {isOpen ? "−" : "+"}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium wrap-anywhere">
            {folder.name || "(unnamed folder)"}
          </span>
          <span className="block text-xs text-muted-foreground">
            {describeFolder(folder)}
          </span>
        </span>
      </button>
      {isOpen && (
        <div className="ml-2 border-l pl-1 sm:ml-3">
          <FolderItems folder={folder} />
        </div>
      )}
    </li>
  );
}

function describeFolder({ fileCount, size }: FolderNode) {
  if (fileCount === 0) {
    return "No files";
  }

  const count = fileCount.toLocaleString("en");
  return `${count} ${fileCount === 1 ? "file" : "files"}, ${formatBytes(size)} unzipped`;
}
