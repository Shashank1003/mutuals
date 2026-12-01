import { formatBytes } from "@/lib/format-bytes";

interface SelectedFileProps {
  file: File;
  onRemove: () => void;
}

export function SelectedFile({ file, onRemove }: SelectedFileProps) {
  return (
    <div
      role="group"
      aria-label="Selected file"
      className="mt-3 flex items-center gap-3 rounded-2xl bg-muted py-2 pr-2 pl-4"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" title={file.name}>
          {file.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatBytes(file.size)}
        </p>
      </div>
      <button
        type="button"
        aria-label={`Remove ${file.name}`}
        onClick={onRemove}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-muted-foreground -outline-offset-2 transition-colors hover:bg-card hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
      >
        <CloseIcon />
      </button>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      className="size-4"
    >
      <path d="m7 7 10 10M17 7 7 17" />
    </svg>
  );
}
