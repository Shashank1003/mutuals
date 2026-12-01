"use client";

import Link from "next/link";

import { useCategoryFiles } from "@/components/category-files-provider";
import { SectionHeading } from "@/components/headings";
import type { PeopleResult } from "@/lib/people/read-people";

import { FollowerHistory } from "./follower-history";
import { ListLink } from "./list-link";
import { useLists } from "./lists-provider";
import { MessageCard } from "./message-card";
import { Notice } from "./notice";

/** Links to each list. Each one opens on its own page. */
export function CategoryList() {
  const { isLoading, categoryFiles, isSaved, history, notice } =
    useCategoryFiles();
  const { comparisons, files } = useLists();

  if (isLoading) {
    return <p className="text-muted-foreground">Loading…</p>;
  }

  const noticeMessage = notice && (
    <Notice role="status" className="mb-6">
      {notice}
    </Notice>
  );

  if (!categoryFiles || categoryFiles.length === 0) {
    return (
      <>
        {noticeMessage}
        <MessageCard
          message={
            categoryFiles
              ? "There are no files in a followers_and_following folder in your upload."
              : "Upload your file to see your lists here."
          }
          // With an upload, the home page doesn't have the form.
          href={categoryFiles ? "/add-export" : "/"}
          linkText={categoryFiles ? "Upload a different file" : "Upload a file"}
        />
        {history.length > 0 && <FollowerHistory />}
      </>
    );
  }

  // If the files can't be compared, every comparison has the same error.
  const error = comparisons.find(({ result }) => result.status === "error");

  return (
    <>
      {noticeMessage}
      {!isSaved && (
        <Notice role="status" className="mb-6">
          Your upload couldn&apos;t be saved in this browser, so you&apos;ll
          need to upload it again if you refresh the page.
        </Notice>
      )}

      <section aria-labelledby="comparisons-heading">
        <SectionHeading id="comparisons-heading" className="mb-4">
          Who doesn&apos;t follow back
        </SectionHeading>
        {error?.result.status === "error" ? (
          <Notice isError>{error.result.message}</Notice>
        ) : (
          <>
            <ul aria-labelledby="comparisons-heading" className="space-y-3">
              {comparisons.map(({ slug, title, description, result }) => (
                <li key={slug}>
                  <ListLink
                    slug={slug}
                    title={title}
                    description={description}
                    count={getCount(result)}
                  />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              These are only accurate if you chose &ldquo;All time&rdquo; as the
              date range when you exported your data from Instagram.
            </p>
          </>
        )}
        {/* If the last numbered file is missing, the app can't tell. */}
        <p className="mt-4 text-sm text-muted-foreground">
          Did Instagram send you several .zip files for this export? Add them
          all, or people could be missing from your lists.
        </p>
        <Link
          href="/add-part"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-accent"
        >
          Add another part
        </Link>
      </section>

      <section aria-labelledby="files-heading" className="mt-10 sm:mt-12">
        <SectionHeading id="files-heading" className="mb-4">
          All lists
        </SectionHeading>
        <ul aria-labelledby="files-heading" className="space-y-3">
          {files.map(({ slug, title, result }) => (
            <li key={slug}>
              <ListLink slug={slug} title={title} count={getCount(result)} />
            </li>
          ))}
        </ul>
      </section>

      <FollowerHistory />
    </>
  );
}

/** There's no count for a file that can't be read, because it isn't empty. */
function getCount(result: PeopleResult) {
  return result.status === "success" ? result.people.length : undefined;
}
