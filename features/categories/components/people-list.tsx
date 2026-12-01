import { useDeferredValue, useId } from "react";

import { PageHeader } from "@/components/headings";
import type { Person } from "@/lib/people/parse-people";

import type { List } from "../utils/get-lists";
import { Notice } from "./notice";
import { PersonCard } from "./person-card";

/** Enough cards to fill a large screen. */
const FIRST_CARDS = 30;

/** Shows the details of everyone in a list. Use a different key for each. */
export function PeopleList({ list }: { list: List }) {
  const { title, description, note, dateLabel, result } = list;
  // Next.js keeps recent pages hidden in the document, so a fixed ID could
  // match another list's heading.
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <PageHeader
        id={headingId}
        title={title}
        description={description}
        badge={
          result.status === "success"
            ? describeCount(result.people.length)
            : undefined
        }
      />

      {result.status === "error" && (
        <Notice role="alert" isError>
          {result.message}
        </Notice>
      )}

      {note && result.status === "success" && (
        <p className="mb-4 text-sm text-muted-foreground">{note}</p>
      )}

      {result.status === "success" && result.people.length === 0 && (
        <p className="text-muted-foreground">
          There&apos;s no one in this list.
        </p>
      )}

      {result.status === "success" && result.people.length > 0 && (
        <PersonCards people={result.people} dateLabel={dateLabel} />
      )}
    </section>
  );
}

interface PersonCardsProps {
  people: Person[];
  dateLabel: string;
}

function PersonCards({ people, dateLabel }: PersonCardsProps) {
  // Show the first cards straight away, then add the rest in the background,
  // so a long list opens quickly.
  const visiblePeople = useDeferredValue(people, people.slice(0, FIRST_CARDS));

  return (
    <ul className="space-y-3">
      {visiblePeople.map((person) => (
        // The browser skips drawing cards that are off screen, so long lists
        // stay fast and can still be searched with Ctrl+F.
        <li
          key={person.id}
          className="[contain-intrinsic-size:auto_9rem] [content-visibility:auto]"
        >
          <PersonCard person={person} dateLabel={dateLabel} />
        </li>
      ))}
    </ul>
  );
}

function describeCount(count: number) {
  return `${count.toLocaleString("en")} ${count === 1 ? "person" : "people"}`;
}
