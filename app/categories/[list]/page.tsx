import type { Metadata } from "next";
import { Suspense } from "react";

import { PageShell } from "@/components/page-shell";
import { ListLoading } from "@/features/categories/components/list-nav";
import { OpenList } from "@/features/categories/components/open-list";
import { KNOWN_SLUGS } from "@/features/categories/utils/list-slugs";

export const metadata: Metadata = {
  // OpenList sets the title. Using the URL to set it here would stop it from
  // being prefetched.
  title: null,
  description: "The people in one of your Instagram lists.",
};

/** Other lists work too, but these are ready before they're first opened. */
export function generateStaticParams() {
  return KNOWN_SLUGS.map((list) => ({ list }));
}

export default function List() {
  return (
    <PageShell isWide>
      {/* The list is in the URL, which isn't in the shell that's prefetched. */}
      <Suspense fallback={<ListLoading />}>
        <OpenList />
      </Suspense>
    </PageShell>
  );
}
