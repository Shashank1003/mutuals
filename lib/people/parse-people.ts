import { fixEncoding } from "./fix-encoding";
import { sortNewestFirst } from "./sort-newest-first";

export interface Person {
  /** Unique, because a file can contain the same username twice. */
  id: number;
  /** Empty if the file doesn't have it. The same goes for `name`. */
  username: string;
  name: string;
  profileUrl: string | null;
  /** The "URL" value in the file. It's often a link to another website. */
  link: string | null;
  date: Date | null;
}

type JsonObject = Record<string, unknown>;
type PersonDetails = Omit<Person, "id">;

/** An error with a message that can be shown to the user. */
export class PeopleFileError extends Error {}

/**
 * Reads the people in a file, newest first. This checks the contents instead of
 * the file's name, so it also works for files such as followers_2.json.
 */
export function parsePeople(text: string): Person[] {
  const records = findRecords(parseJson(text));
  const people = sortNewestFirst(
    records.map(parsePerson).filter((person) => person !== null),
  ).map((person, id) => ({ id, ...person }));

  // Don't make a file that can't be understood look like an empty list.
  if (records.length > 0 && people.length === 0) {
    throw unsupported();
  }

  return people;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new PeopleFileError(
      "This file isn't valid JSON. When you export your data from Instagram, choose JSON as the format.",
    );
  }
}

/**
 * Finds the records in any of these:
 * - a list of records, as in followers_1.json
 * - one record on its own, as in blocked_profiles.json
 * - an object with lists inside it, as in following.json
 */
function findRecords(data: unknown): unknown[] {
  if (Array.isArray(data)) {
    return data;
  }
  if (!isObject(data)) {
    throw unsupported();
  }
  if ("label_values" in data || "string_list_data" in data) {
    return [data];
  }

  const values = Object.values(data);
  const lists = values.filter((value) => Array.isArray(value));

  if (values.length > 0 && lists.length === 0) {
    throw unsupported();
  }

  return lists.flat();
}

function parsePerson(record: unknown): PersonDetails | null {
  if (!isObject(record)) {
    return null;
  }

  const person = Array.isArray(record.label_values)
    ? parseLabelValues(record, record.label_values)
    : parseStringList(record);

  return person.username || person.name ? person : null;
}

/** Reads the format with "URL", "Name" and "Username" labels. */
function parseLabelValues(
  record: JsonObject,
  labelValues: unknown[],
): PersonDetails {
  function getValue(label: string) {
    const item = labelValues
      .filter(isObject)
      .find((value) => value.label === label);
    return toText(item?.value);
  }

  const username = getValue("Username");

  return {
    username,
    name: getValue("Name"),
    profileUrl: getProfileUrl(username),
    link: toWebUrl(getValue("URL")),
    date: toDate(record.timestamp),
  };
}

/** Reads the format used by the followers and following files. */
function parseStringList(record: JsonObject): PersonDetails {
  const item: unknown = Array.isArray(record.string_list_data)
    ? record.string_list_data[0]
    : undefined;
  const details = isObject(item) ? item : {};

  // Followers have the username in `value`, and following has it in `title`.
  const username = toText(details.value) || toText(record.title);

  return {
    username,
    name: "",
    profileUrl: toWebUrl(toText(details.href)) ?? getProfileUrl(username),
    link: null,
    date: toDate(details.timestamp),
  };
}

function getProfileUrl(username: string) {
  return username
    ? `https://www.instagram.com/${encodeURIComponent(username)}`
    : null;
}

/** Only allows web links. Others, such as `javascript:`, can be unsafe. */
function toWebUrl(text: string) {
  return /^https?:\/\//i.test(text) && URL.canParse(text) ? text : null;
}

function toText(value: unknown) {
  return typeof value === "string" ? fixEncoding(value).trim() : "";
}

/** Timestamps are in seconds. Zero means that there's no date. */
function toDate(value: unknown) {
  if (typeof value !== "number" || value <= 0) {
    return null;
  }

  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function unsupported() {
  return new PeopleFileError("This file doesn't have a list of people.");
}
