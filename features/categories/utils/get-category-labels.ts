import {
  findCategory,
  parseFileName,
  removeExtension,
} from "@/lib/people/find-category";

/** Gets the text to show for a file. Its names are set in lib/misc.ts. */
export function getCategoryLabels(fileName: string) {
  const { part } = parseFileName(fileName);
  const category = findCategory(fileName);

  if (!category) {
    return { displayName: toReadableName(fileName), dateLabel: "Date" };
  }

  return {
    // Long lists are split into several files, which need different names.
    displayName:
      part > 1
        ? `${category.display_name} (part ${part})`
        : category.display_name,
    dateLabel: category.date_label,
  };
}

/** Turns a name such as "other_list.json" into "Other list". */
function toReadableName(fileName: string) {
  const name = removeExtension(fileName).replace(/_+/g, " ").trim();
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : fileName;
}
