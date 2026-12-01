import Link from "next/link";
import { useState } from "react";

import { useCategoryFiles } from "@/components/category-files-provider";
import { SectionHeading } from "@/components/headings";
import { formatExportDate } from "@/lib/export-details";

import { Notice } from "./notice";

/** Lists the exports used to estimate when people stopped following. */
export function FollowerHistory() {
  const { history, isHistorySaved, removeFromHistory, clearHistory } =
    useCategoryFiles();
  const [isConfirming, setIsConfirming] = useState(false);
  // If the saved history can't be read, deleting it is the only way to fix it.
  const canDelete = history.length > 0 || !isHistorySaved;

  return (
    <section aria-labelledby="history-heading" className="mt-10 sm:mt-12">
      <SectionHeading id="history-heading">Follower history</SectionHeading>
      <p className="mt-2 text-sm text-muted-foreground">
        Compares your exports to estimate when people stopped following you. The
        more often you add one, the more accurate it is. Only follower usernames
        are kept, and only in this browser, so keep your .zip files as a backup.
        Don&apos;t rename them, because their names usually include the username
        and date needed to add them.
      </p>

      {!isHistorySaved && (
        <Notice role="status" className="mt-4">
          {history.length > 0
            ? "Changes to your history couldn't be saved in this browser, so they'll be lost if you refresh the page."
            : "Your saved history couldn't be read, so new exports can't be saved to it. If refreshing the page doesn't help, deleting your history might."}
        </Notice>
      )}

      {history.length > 0 && (
        <ul
          aria-labelledby="history-heading"
          className="mt-4 divide-y rounded-2xl border bg-card text-card-foreground"
        >
          {history.map(({ account, date, usernames }) => (
            <li
              key={`${account} ${date}`}
              className="flex items-center justify-between gap-3 py-2 pr-2 pl-4 sm:pl-5"
            >
              <div className="min-w-0">
                <p className="font-medium">{formatExportDate(date)}</p>
                <p className="text-sm wrap-anywhere text-muted-foreground">
                  @{account}, {usernames.length.toLocaleString("en")}{" "}
                  {usernames.length === 1 ? "follower" : "followers"}
                </p>
              </div>
              <button
                type="button"
                aria-label={`Remove @${account}'s ${formatExportDate(date)} export`}
                onClick={() => void removeFromHistory({ account, date })}
                className="min-h-11 shrink-0 cursor-pointer rounded-full px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-5">
        <Link
          href="/add-export"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-accent"
        >
          Add another export
        </Link>
        {canDelete && !isConfirming && (
          <button
            type="button"
            onClick={() => setIsConfirming(true)}
            className="min-h-11 cursor-pointer text-sm font-semibold text-danger transition-colors hover:text-foreground"
          >
            Delete history
          </button>
        )}
      </div>

      {canDelete && isConfirming && (
        <div
          role="group"
          aria-labelledby="delete-history-question"
          className="mt-2 rounded-2xl border bg-card p-4 text-card-foreground sm:px-5"
        >
          <p id="delete-history-question" className="text-sm">
            Delete the history for every account? You&apos;ll need your .zip
            files to add it again.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setIsConfirming(false);
                void clearHistory();
              }}
              className="min-h-11 cursor-pointer rounded-full bg-danger px-4 text-sm font-semibold text-danger-foreground transition-opacity hover:opacity-90"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setIsConfirming(false)}
              className="min-h-11 cursor-pointer rounded-full bg-muted px-4 text-sm font-semibold transition-colors hover:bg-border"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
