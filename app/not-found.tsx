import type { Metadata } from "next";
import Link from "next/link";

import { PageNav } from "@/components/page-nav";
import { PageShell } from "@/components/page-shell";

const TITLE = "Page not found";

export const metadata: Metadata = { title: TITLE };

/**
 * Next.js's own version is white for people who use light mode, so the logo
 * would be hard to see.
 */
export default function NotFound() {
  return (
    <PageShell
      isWide
      nav={<PageNav current={TITLE} />}
      title={TITLE}
      description="This page doesn't exist."
    >
      <Link
        href="/"
        className="inline-flex min-h-11 items-center font-semibold text-primary transition-colors hover:text-accent"
      >
        Go to the home page
      </Link>
    </PageShell>
  );
}
