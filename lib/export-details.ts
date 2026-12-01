/** Which account an export is from, and when it was made. */
export interface ExportDetails {
  /** The Instagram username, in lowercase. */
  account: string;
  /** Written as YYYY-MM-DD, so dates can be compared as text. */
  date: string;
}

/** Instagram usually names exports like this, with an ID at the end. */
const EXPORT_NAME =
  /^instagram-([a-z0-9._]{1,30})-(\d{4}-\d{2}-\d{2})(?=[-. ])/i;

/** These are days, not times, so UTC stops them moving to another day. */
const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeZone: "UTC",
});

/** Finds an export's details in its file name, if they're there. */
export function detectExportDetails(fileName: string): ExportDetails | null {
  const match = EXPORT_NAME.exec(fileName);

  return match && isExportDate(match[2])
    ? { account: match[1].toLowerCase(), date: match[2] }
    : null;
}

/** Checks that this is a real day, so not one such as 2026-02-31. */
export function isExportDate(text: string) {
  const date = new Date(`${text}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text
  );
}

/** Formats an export's date for display, such as "Nov 30, 2026". */
export function formatExportDate(date: string) {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}
