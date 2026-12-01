import type { Metadata } from "next";

import { PageNav } from "@/components/page-nav";
import { PageShell } from "@/components/page-shell";
import { CategoryList } from "@/features/categories/components/category-list";
import { UploadControl } from "@/features/categories/components/upload-control";

const TITLE = "Your connections";
const DESCRIPTION =
  "Your followers, who you follow, and more from your Instagram data.";

export const metadata: Metadata = { title: TITLE, description: DESCRIPTION };

export default function Categories() {
  return (
    <PageShell
      isWide
      nav={<PageNav current={TITLE} />}
      title={TITLE}
      description={DESCRIPTION}
      action={<UploadControl />}
    >
      <CategoryList />
    </PageShell>
  );
}
