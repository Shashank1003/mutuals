import { PageShell } from "@/components/page-shell";
import { GuidePrompt } from "@/features/guide/components/guide-prompt";
import { UploadForm } from "@/features/upload/components/upload-form";

export default function Home() {
  return (
    <PageShell
      title="Upload your file"
      description="Choose the .zip file you exported from Instagram."
    >
      <UploadForm />
      <GuidePrompt />
    </PageShell>
  );
}
