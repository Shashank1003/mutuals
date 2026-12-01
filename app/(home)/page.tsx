import { PageShell } from "@/components/page-shell";
import { GuidePrompt } from "@/features/guide/components/guide-prompt";
import { HomeUpload } from "@/features/upload/components/home-upload";

/** For uploading a file, or seeing the one that's already uploaded. */
export default function Home() {
  return (
    <PageShell>
      <HomeUpload>
        <GuidePrompt />
      </HomeUpload>
    </PageShell>
  );
}
