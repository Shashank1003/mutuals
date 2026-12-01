import type { ReactNode } from "react";

import { SectionHeading } from "@/components/headings";

import { UploadLink } from "./upload-link";

const HELP_URL = "https://help.instagram.com/181231772500920";

/**
 * Instagram's menus change, so check these steps from time to time. They were
 * last checked against other websites' guides in November 2026.
 */
export function ExportGuide() {
  return (
    <>
      <section aria-labelledby="create-heading">
        <SectionHeading id="create-heading" className="mb-4">
          Create your export
        </SectionHeading>
        <ol className="space-y-3">
          <Step number={1} title="Open Accounts Center">
            <p>
              <Label>In the app:</Label> go to your profile, tap the menu (three
              lines), then tap <Label>Accounts Center</Label>.
            </p>
            <p>
              <Label>On the website:</Label> click <Label>More</Label>, then{" "}
              <Label>Settings</Label>, then <Label>Accounts Center</Label>.
            </p>
            <p>It might be called Meta Account instead.</p>
          </Step>
          <Step number={2} title="Start a new export">
            <p>
              Choose <Label>Your information and permissions</Label>, then{" "}
              <Label>Export your information</Label>, then{" "}
              <Label>Create export</Label>.
            </p>
          </Step>
          <Step number={3} title="Choose your profile">
            <p>
              Choose your Instagram profile, then{" "}
              <Label>Export to device</Label>.
            </p>
          </Step>
          <Step number={4} title="Choose only your followers and following">
            <p>
              Open <Label>Customize information</Label> and clear everything
              except <Label>Followers and following</Label>, which is under
              Connections. This keeps the file small and leaves out private data
              that isn&apos;t needed, such as your messages.
            </p>
          </Step>
          <Step number={5} title="Set the date range to All time" isImportant>
            <p>
              Open <Label>Date range</Label> and choose <Label>All time</Label>.
              Otherwise, people can be missing and your results will be wrong.
            </p>
          </Step>
          <Step number={6} title="Set the format to JSON" isImportant>
            <p>
              Open <Label>Format</Label> and choose <Label>JSON</Label>. HTML
              files don&apos;t work here.
            </p>
          </Step>
          <Step number={7} title="Start the export">
            <p>
              Save your choices, then choose <Label>Start export</Label>.
              Instagram might ask for your password. Only enter it on Instagram,
              because this site never needs it.
            </p>
          </Step>
        </ol>
      </section>

      <section aria-labelledby="upload-heading" className="mt-10 sm:mt-12">
        <SectionHeading id="upload-heading" className="mb-4">
          Download and upload it
        </SectionHeading>
        <ol className="space-y-3">
          <Step number={8} title="Wait for Instagram">
            <p>
              Instagram tells you when your file is ready. Small exports are
              usually quicker, but some can take days.
            </p>
          </Step>
          <Step number={9} title="Download the .zip file">
            <p>
              Go back to <Label>Export your information</Label> and find it
              under <Label>Available downloads</Label>. It&apos;s usually only
              there for 4 days. If there are several files, download them all.
            </p>
          </Step>
          <Step number={10} title="Don't unzip or rename it" isImportant>
            <p>
              The original name usually includes your username and the
              export&apos;s date. They&apos;re needed to estimate when people
              stopped following you.
            </p>
          </Step>
          <Step number={11} title="Upload it here">
            <p>Your file is read in your browser and isn&apos;t sent to us.</p>
            <p>
              If you have several files from the same export, upload one that
              has your followers or following. Then use{" "}
              <Label>Add another part</Label> for each of the others.
            </p>
          </Step>
        </ol>
        <UploadLink />
      </section>

      <p className="mt-10 text-sm text-muted-foreground sm:mt-12">
        Instagram sometimes changes its menus, so yours might look different. If
        you get stuck, see{" "}
        <a
          href={HELP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline underline-offset-4 transition-colors hover:text-accent"
        >
          Instagram&apos;s help page
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        .
      </p>
    </>
  );
}

interface StepProps {
  number: number;
  title: string;
  /** For steps that stop this site from working properly if they're missed. */
  isImportant?: boolean;
  children: ReactNode;
}

function Step({ number, title, isImportant = false, children }: StepProps) {
  return (
    <li className="flex gap-4 rounded-2xl border bg-linear-to-r from-card to-muted p-4 text-card-foreground sm:px-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-background font-semibold text-primary tabular-nums">
        <span className="sr-only">Step </span>
        {number}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-base/snug font-semibold sm:text-lg/snug">
            {title}
          </h3>
          {isImportant && (
            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary-foreground">
              Important
            </span>
          )}
        </div>
        <div className="mt-1 space-y-2 text-sm text-muted-foreground">
          {children}
        </div>
      </div>
    </li>
  );
}

/** Text to look for on Instagram, or a short label. */
function Label({ children }: { children: ReactNode }) {
  return (
    <strong className="font-semibold text-card-foreground">{children}</strong>
  );
}
