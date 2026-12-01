import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { formatExportDate } from "@/lib/export-details";

import type { PersonWithEstimate } from "../utils/estimate-unfollows";
import { getAvatarHue } from "../utils/get-avatar-hue";
import { ArrowBadge } from "./arrow-badge";

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

interface PersonCardProps {
  person: PersonWithEstimate;
  /** What the person's date means, such as "Blocked". */
  dateLabel: string;
}

/**
 * Shows a person's details, leaving out any that the file doesn't have.
 * Clicking anywhere on the card opens the person's profile.
 */
export function PersonCard({ person, dateLabel }: PersonCardProps) {
  const { username, name, profileUrl, link, date, unfollowEstimate } = person;
  const title = name || username;

  return (
    <article
      className={cn(
        "relative grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-2xl border bg-linear-to-r from-card to-muted p-4 text-card-foreground sm:gap-4 sm:px-5",
        profileUrl &&
          "group transition-colors duration-300 hover:border-primary",
      )}
    >
      {/*
       * Exports don't include profile pictures, so this shows an initial. Its
       * color comes from the username, because names can change or be missing.
       */}
      <span
        aria-hidden="true"
        style={
          { "--avatar-hue": getAvatarHue(username || name) } as CSSProperties
        }
        className="flex size-12 items-center justify-center rounded-full bg-linear-to-br from-avatar-from to-avatar-to text-lg font-semibold text-avatar-foreground"
      >
        {getInitial(title)}
      </span>
      <div className="min-w-0">
        <h2 className="text-base/snug font-semibold wrap-anywhere sm:text-lg/snug">
          {title}
        </h2>
        {/* Without a name, the title is already the username. */}
        {name && username && (
          <p className="text-sm wrap-anywhere text-muted-foreground">
            @{username}
          </p>
        )}
      </div>

      {profileUrl && <ArrowBadge direction="up-right" />}

      <dl className="col-span-full grid gap-y-2 text-sm sm:col-start-2">
        {unfollowEstimate && (
          <Detail label="Stopped following">
            Between {formatExportDate(unfollowEstimate.lastSeen)} and{" "}
            {formatExportDate(unfollowEstimate.firstMissing)}
          </Detail>
        )}
        {date && (
          <Detail label={dateLabel}>
            <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
          </Detail>
        )}
        {profileUrl && (
          <Detail label="Profile">
            {/* The link's ::after covers the card, so all of it is clickable. */}
            <ExternalLink
              href={profileUrl}
              className="after:absolute after:inset-0 after:rounded-2xl"
            />
          </Detail>
        )}
        {link && (
          <Detail label="Link">
            {/* This stays above the profile link, so it can be clicked too. */}
            <ExternalLink href={link} className="relative z-10 inline-block" />
          </Detail>
        )}
      </dl>
    </article>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 gap-3">
      <dt className="w-22 shrink-0 text-muted-foreground sm:w-32">{label}</dt>
      <dd className="min-w-0 wrap-anywhere">{children}</dd>
    </div>
  );
}

interface ExternalLinkProps {
  href: string;
  className: string;
}

function ExternalLink({ href, className }: ExternalLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        // The margin keeps the top of the card in view when it's focused.
        "scroll-mt-32 text-primary transition-colors hover:text-accent",
        className,
      )}
    >
      {href.replace(/^https?:\/\/(www\.)?/i, "")}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Array.from keeps emoji and other long characters in one piece. */
function getInitial(text: string) {
  return (Array.from(text)[0] ?? "").toUpperCase();
}
