import Link from "next/link";

import { PageHeading } from "@/components/headings";

interface MessageCardProps {
  /** The page's main heading. Leave it out if the page already has one. */
  title?: string;
  message: string;
  href: string;
  linkText: string;
}

/** Explains why there's nothing to show, and links to what to do next. */
export function MessageCard({
  title,
  message,
  href,
  linkText,
}: MessageCardProps) {
  return (
    <div className="rounded-3xl border bg-card px-5 py-12 text-center text-card-foreground shadow-panel sm:px-6 sm:py-16">
      {title && <PageHeading className="mb-2">{title}</PageHeading>}
      <p className="text-muted-foreground">{message}</p>
      <Link
        href={href}
        className="mt-2 inline-flex min-h-11 items-center font-semibold text-primary transition-colors hover:text-accent"
      >
        {linkText}
      </Link>
    </div>
  );
}
