/*
 * Fixed values used in the app, kept in one place so they're easy to change.
 */

interface CategoryInfo {
  /** The file's name in the Instagram export. */
  file_name: string;
  /** The name that people see. */
  display_name: string;
  /** What each person's date means. */
  date_label: string;
}

/**
 * The files that have their own display name. Use it like an enum, such as
 * `CATEGORIES.FOLLOWERS.display_name`.
 */
export const CATEGORIES = {
  FOLLOWERS: {
    // Long lists are split up, so this also covers followers_2.json and so on.
    file_name: "followers_1.json",
    display_name: "Followers",
    date_label: "Followed you",
  },
  FOLLOWING: {
    file_name: "following.json",
    display_name: "Following",
    date_label: "Followed",
  },
  CLOSE_FRIENDS: {
    file_name: "close_friends.json",
    display_name: "Close friends",
    date_label: "Added",
  },
  BLOCKED_PROFILES: {
    file_name: "blocked_profiles.json",
    display_name: "Blocked profiles",
    date_label: "Blocked",
  },
  PENDING_FOLLOW_REQUESTS: {
    file_name: "pending_follow_requests.json",
    display_name: "Pending follow requests",
    date_label: "Requested",
  },
  RECENT_FOLLOW_REQUESTS: {
    file_name: "recent_follow_requests.json",
    display_name: "Recent follow requests",
    date_label: "Requested",
  },
  RECEIVED_FOLLOW_REQUESTS: {
    file_name: "follow_requests_you've_received.json",
    display_name: "Follow requests you've received",
    date_label: "Received",
  },
  REMOVED_SUGGESTIONS: {
    file_name: "removed_suggestions.json",
    display_name: "Removed suggestions",
    date_label: "Removed",
  },
  RECENTLY_UNFOLLOWED_PROFILES: {
    file_name: "recently_unfollowed_profiles.json",
    display_name: "Recently unfollowed profiles",
    date_label: "Unfollowed",
  },
} as const satisfies Record<string, CategoryInfo>;

interface ComparisonInfo {
  /** The end of the list's URL, such as /categories/fans. */
  id: string;
  /** The name that people see. */
  display_name: string;
  description: string;
  /** What each person's date means. */
  date_label: string;
}

/** The lists that are made by comparing followers and following. */
export const COMPARISONS = {
  FANS: {
    id: "fans",
    display_name: "Fans",
    description: "They follow you, but you don't follow them back.",
    date_label: CATEGORIES.FOLLOWERS.date_label,
  },
  NOT_FOLLOWING_BACK: {
    id: "not-following-back",
    display_name: "Not following you back",
    description: "You follow them, but they don't follow you back.",
    date_label: CATEGORIES.FOLLOWING.date_label,
  },
} as const satisfies Record<string, ComparisonInfo>;
