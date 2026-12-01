import { type Breadcrumb, PageNav } from "@/components/page-nav";

const PARENTS: Breadcrumb[] = [
  { label: "Your connections", href: "/categories" },
];

interface ListNavProps {
  /** The page's name. Leave it out while it's loading. */
  current?: string;
}

/** The Back button and breadcrumbs for a list's page. */
export function ListNav({ current }: ListNavProps) {
  return <PageNav parents={PARENTS} current={current} />;
}

/** Shown until the list is ready. */
export function ListLoading() {
  return (
    <>
      <ListNav />
      <p className="text-muted-foreground">Loading…</p>
    </>
  );
}
