import type { Metadata } from "next";

import { type Breadcrumb, PageNav } from "@/components/page-nav";
import { PageShell } from "@/components/page-shell";
import { UploadForm } from "@/features/upload/components/upload-form";

const TITLE = "Add another export";
const DESCRIPTION =
  "Choose an older or newer .zip file. To add it to your history, it needs its original name from Instagram.";
const PARENTS: Breadcrumb[] = [
  { label: "Your connections", href: "/categories" },
];

export const metadata: Metadata = { title: TITLE, description: DESCRIPTION };

/** For people with an upload who want to add to their history. */
export default function AddExport() {
  return (
    <PageShell
      isWide
      nav={<PageNav parents={PARENTS} current={TITLE} />}
      title={TITLE}
      description={DESCRIPTION}
    >
      <UploadForm />
    </PageShell>
  );
}
