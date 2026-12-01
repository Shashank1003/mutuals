import type { Metadata } from "next";

import { PageNav } from "@/components/page-nav";
import { PageShell } from "@/components/page-shell";
import { ExportGuide } from "@/features/guide/components/export-guide";

const TITLE = "How to export your Instagram data";
const DESCRIPTION =
  "Create the .zip file on Instagram, then upload it here. You can use the Instagram app or website.";

export const metadata: Metadata = { title: TITLE, description: DESCRIPTION };

export default function Guide() {
  return (
    <PageShell
      isWide
      nav={<PageNav current="Export guide" />}
      title={TITLE}
      description={DESCRIPTION}
    >
      <ExportGuide />
    </PageShell>
  );
}
