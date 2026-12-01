import Link from "next/link";

import { ArrowBadge } from "./arrow-badge";

interface ListLinkProps {
  /** The end of the list's URL. */
  slug: string;
  title: string;
  description?: string;
  count?: number;
}

/** A row that opens a list of people. */
export function ListLink({ slug, title, description, count }: ListLinkProps) {
  return (
    <Link
      href={`/categories/${slug}`}
      className="group relative isolate flex min-h-16 items-center justify-between gap-4 overflow-hidden rounded-2xl border bg-linear-to-r from-card to-muted px-4 py-3 text-card-foreground transition-colors duration-300 hover:text-primary-foreground sm:px-5"
    >
      {/* Sweeps across the row when it's hovered. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 origin-left scale-x-0 bg-linear-to-r from-primary to-accent transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
      />
      <span className="min-w-0 flex-1 transition-transform duration-500 ease-out group-hover:translate-x-1 motion-reduce:transition-none">
        <span className="block text-base/snug font-semibold wrap-anywhere sm:text-lg/snug">
          {title}
        </span>
        {description && (
          <span className="block text-sm text-muted-foreground transition-colors duration-300 group-hover:text-primary-foreground">
            {description}
          </span>
        )}
      </span>
      {count !== undefined && (
        <span className="text-lg font-semibold text-primary tabular-nums transition-colors duration-300 group-hover:text-primary-foreground sm:text-2xl">
          {count.toLocaleString("en")}
          <span className="sr-only"> {count === 1 ? "person" : "people"}</span>
        </span>
      )}
      <ArrowBadge direction="right" />
    </Link>
  );
}
