import type { Upload } from "@/lib/category-files-storage";
import type { FollowerSnapshot } from "@/lib/follower-history";
import { type PeopleResult, readPeople } from "@/lib/people/read-people";

import { getCategoryLabels } from "./get-category-labels";
import { getComparisons } from "./get-comparisons";
import { createUniqueSlugs } from "./list-slugs";

export interface List {
  /** The end of the list's URL. Each list has a different one. */
  slug: string;
  title: string;
  description?: string;
  /** Anything else that helps explain the list. */
  note?: string;
  /** What each person's date means, such as "Blocked". */
  dateLabel: string;
  result: PeopleResult;
}

/** Gets every list: the comparisons, and one for each file. */
export function getLists(
  upload: Omit<Upload, "fileNames">,
  history: FollowerSnapshot[],
) {
  const comparisons = getComparisons(upload, history).map(
    ({ id, display_name, description, note, date_label, result }): List => ({
      slug: id,
      title: display_name,
      description,
      note,
      dateLabel: date_label,
      result,
    }),
  );

  const getUniqueSlug = createUniqueSlugs(comparisons.map(({ slug }) => slug));
  const files = upload.categoryFiles.map((file): List => {
    const { displayName, dateLabel } = getCategoryLabels(file.name);

    return {
      slug: getUniqueSlug(displayName),
      title: displayName,
      dateLabel,
      result: readPeople(file),
    };
  });

  return { comparisons, files };
}
