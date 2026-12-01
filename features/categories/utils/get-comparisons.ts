import type { Upload } from "@/lib/category-files-storage";
import type { FollowerSnapshot } from "@/lib/follower-history";
import { CATEGORIES, COMPARISONS } from "@/lib/misc";
import type { Person } from "@/lib/people/parse-people";
import { readCategory } from "@/lib/people/read-category";
import type { PeopleResult } from "@/lib/people/read-people";

import { comparePeople } from "./compare-people";
import { estimateUnfollows } from "./estimate-unfollows";

/** Gets the lists that are made by comparing followers and following. */
export function getComparisons(
  { categoryFiles, details }: Omit<Upload, "fileNames">,
  history: FollowerSnapshot[],
) {
  const followers = readCategory(categoryFiles, CATEGORIES.FOLLOWERS);
  const following = readCategory(categoryFiles, CATEGORIES.FOLLOWING);

  // Both lists need all of the data. For example, if following is missing,
  // every follower would look like a fan.
  const error = [followers, following].find(
    (result) => result.status === "error",
  );
  const { fans, notFollowingBack } =
    followers.status === "success" && following.status === "success"
      ? comparePeople(followers.people, following.people)
      : { fans: [], notFollowingBack: [] };

  function toResult(people: Person[]): PeopleResult {
    return error ?? { status: "success", people };
  }

  return [
    {
      ...COMPARISONS.NOT_FOLLOWING_BACK,
      note: getEstimateNote(details, history),
      result: toResult(
        // Without a date, there's no way to tell which exports are older.
        details
          ? estimateUnfollows(notFollowingBack, details, history)
          : notFollowingBack,
      ),
    },
    { ...COMPARISONS.FANS, note: undefined, result: toResult(fans) },
  ];
}

/** Explains the estimates, or how to get them. */
function getEstimateNote(
  details: Upload["details"],
  history: FollowerSnapshot[],
) {
  if (!details) {
    return "Want to see when people stopped following you? Your file's name needs to include your username and the export's date, as Instagram's original names usually do. Upload it again with that name, such as instagram-username-2026-11-30-abc123.zip, then add an older or newer export.";
  }

  const hasOlder = history.some(
    ({ account, date }) => account === details.account && date < details.date,
  );

  return hasOlder
    ? "“Stopped following” is estimated by comparing your exports, and the most recent are first. People can also go missing if they changed their username, deactivated their account, or one of you blocked or removed the other. Anyone without an estimate isn't a follower in your older exports."
    : "To see when people stopped following you, add an older export, or a newer one later on. The dates can only be estimated by comparing exports.";
}
