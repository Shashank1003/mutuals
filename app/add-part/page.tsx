import type { Metadata } from "next";

import { type Breadcrumb, PageNav } from "@/components/page-nav";
import { PageShell } from "@/components/page-shell";
import { UploadForm } from "@/features/upload/components/upload-form";

const TITLE = "Add another part";
const DESCRIPTION =
  "If Instagram split your export into several .zip files, add the others one at a time. They must all be from the same export.";
const PARENTS: Breadcrumb[] = [
  { label: "Your connections", href: "/categories" },
];

export const metadata: Metadata = { title: TITLE, description: DESCRIPTION };

/** Adds to the current upload, instead of replacing it. */
export default function AddPart() {
  return (
    <PageShell
      isWide
      nav={<PageNav parents={PARENTS} current={TITLE} />}
      title={TITLE}
      description={DESCRIPTION}
    >
      <UploadForm isPart />
    </PageShell>
  );
}
