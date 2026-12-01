# Future plans

Ideas that haven't been built yet. Each one explains the problem, so that it
still makes sense later. Check the code before starting, because it may have
changed since the plan was written.

| Plan                                                                 | Status      | Added        |
| -------------------------------------------------------------------- | ----------- | ------------ |
| [Back up and restore history](#back-up-and-restore-follower-history) | Not started | Nov 30, 2026 |

To add a plan, add a row above and a section below with the same headings.

## Back up and restore follower history

### Summary

Add **Download backup** and **Restore backup** buttons to the Follower history
section. People could keep their history in a file, then restore it or move it
to another browser or device. This doesn't need a server, database or account.

### Background

Instagram's exports don't say when someone unfollowed you. The app estimates it
by comparing the followers in exports from different dates. For each export, it
saves the account, the export date and the followers' usernames.

This history is only in the browser's Cache Storage, under
`follower-history-v1`. It's separate from the current upload, and it doesn't
include the .zip files. The code is in `lib/follower-history.ts`.

### Problem statement

The history gets more useful over time, but it's only in one browser and there's
no way to back it up from the app:

- **It can be lost.** Clearing the site's data deletes it. The browser can also
  delete it, such as when storage runs low.
- **It can't be moved.** It isn't shared with other browsers, browser profiles
  or devices.
- **It's tied to the site's address.** For example, `localhost:3000` and the
  live site have separate histories, so changing the address leaves it behind.
- **It's slow to rebuild.** Every .zip has to be added again, one export at a
  time. Renamed files also need their original names back first.

### Why it's needed

- **Some of it can't be replaced.** A new export only has current followers.
  Without the history or the old .zip files, past estimates can't be worked out
  again.
- **Losing part of it makes estimates less accurate.** With fewer exports to
  compare, date ranges get wider, and some people no longer have an estimate.
- **Backups would be smaller and more private than .zip files.** They'd only
  have what's in the history, while an export can also include photos and
  messages.

### Goals

- Back up the whole history in one file.
- Restore it in any supported browser, at any address the app is used from.
- Never lose or change existing history when restoring.
- Keep everything on the person's device.

### Out of scope

- Automatic backups, or syncing between devices.
- Backing up the current upload. It can be added again from its .zip.
- Backing up the .zip files.
- Encrypting backups. See [Open questions](#open-questions).

### What it will do

**Download backup**

1. Only shows when there's history to back up.
2. Reads the latest saved history, in case another tab has changed it. If it
   can't be read, it shows an error instead of downloading an empty backup. If
   storage isn't available, it uses the history in memory.
3. Downloads a file such as `follower-history-backup-2026-11-30.json`. The name
   doesn't include a username, because file names are easy for others to see.
4. Explains that the file isn't encrypted and includes usernames, so it should
   be kept somewhere private.

**Restore backup**

1. Always shows, even if there's no history or nothing has been uploaded. That's
   when it's needed most.
2. Checks the whole file before changing anything. If any of it isn't valid,
   nothing is restored.
3. Shows the accounts, the date range, and how many exports are new or already
   there, then asks for confirmation.
4. Adds the exports that are missing. If both have an export with the same
   account and date, it keeps the one already in the browser. Nothing is
   deleted, and restoring the same file twice changes nothing.
5. Shows how many exports were added and skipped, and updates the estimates
   straight away. If they couldn't be saved, it says that they'll be lost after
   a refresh.

Restoring doesn't bring back the category lists, because the current upload
isn't in the backup. If nothing has been uploaded, or the upload has no username
and date, it explains that the latest export needs to be uploaded with them to
see estimates.

### File format

```json
{
  "app": "followers_fe",
  "type": "follower-history",
  "version": 1,
  "createdAt": "2026-11-30T14:05:00.000Z",
  "snapshots": [
    {
      "account": "my_username",
      "date": "2026-11-29",
      "usernames": ["follower_one", "follower_two"]
    }
  ]
}
```

- `app` and `type` identify the file, so others can be rejected.
- `version` is the version of the file format, not the cache. If the format
  changes, newer versions of the app should still open older backups. A version
  that isn't supported needs a clear message.

### How it could be built

| Part                  | Where                                                |
| --------------------- | ---------------------------------------------------- |
| Creating and checking | A new file, such as `lib/follower-history-backup.ts` |
| Saving and merging    | `lib/follower-history.ts`                            |
| Updating the app      | `components/category-files-provider.tsx`             |
| Buttons and messages  | `features/categories/components/` (Follower history) |

- **Downloading:** create a `Blob` and a temporary link to it. Revoke the link's
  URL after the download has started.
- **Checking:** treat the file as untrusted. Set a size limit before reading it.
  Check every field, including that dates are real and account names are valid.
  Make usernames lowercase, and remove empty ones and duplicates. Reject a
  backup that has the same account and date twice. Show text from the file using
  React, never as HTML.
- **Merging:** put the existing exports in a `Map`, with the account and date as
  the key, then add the ones that are missing. Finding what's missing takes
  O(e + b) on average, for e existing exports and b exports in the backup. Then
  sort them, because `estimateUnfollows` needs the newest export first.
- **Saving:** use `updateHistory`, so that the merge uses the latest history and
  other tabs can't overwrite it. Don't use `addSnapshot` to merge, because it
  replaces exports that have the same account and date.
- **Unreadable history:** restoring must not overwrite it. Explain the problem,
  and let people decide whether to delete it first. Currently, **Delete
  history** is hidden when no history could be loaded, so that needs to change.
- **Showing the section:** it's currently hidden if there's no history and no
  upload, or the upload has no category files. Show it in those cases too.

### Privacy and security

- Creating and restoring backups happens in the browser. Nothing is sent to a
  server.
- Backups have other people's usernames and aren't encrypted. Anyone who can
  open the file can read them, and cloud storage may sync it from a downloads
  folder.
- **Delete history** can't delete backups that have been downloaded. The
  confirmation message needs to say so.
- A backup could have been edited. Checking its format can't prove that its
  usernames or dates are correct, so people should only restore their own.

### Risks

| Risk                                        | How to reduce it                                 |
| ------------------------------------------- | ------------------------------------------------ |
| Restoring damages the existing history      | Check the whole file first, and only add exports |
| A backup is from someone else's account     | Show its accounts before restoring it            |
| There isn't enough storage                  | Keep the saved history, and explain the problem  |
| A very large file freezes the page          | Set a size limit, and test with a large history  |
| People forget to make backups               | Consider a reminder after adding an export       |
| A backup can't be opened by a later version | Keep tests that open a backup of each version    |

For scale, 52 exports with 10,000 followers each took up about 5.4 MB in a test
with short usernames. Longer ones take up more space, so set the size limit well
above this.

### It's done when

- [ ] A backup restored in an empty browser has the same history and, with the
      same current upload and its details, gives the same estimates.
- [ ] Restoring a backup never removes or changes an existing export.
- [ ] Restoring the same backup twice makes no changes the second time.
- [ ] Invalid, damaged, oversized and unsupported files show a clear message and
      change nothing.
- [ ] If saving fails, the saved history doesn't change, and there's a clear
      message.
- [ ] If the saved history can't be read, it isn't overwritten or downloaded as
      an empty backup, and there's a way to delete it.
- [ ] Changes made in another tab during a restore aren't lost.
- [ ] Several accounts in one backup stay separate.
- [ ] Backups can be restored before anything has been uploaded.
- [ ] Nothing is sent to a server.
- [ ] It works with a keyboard and screen reader, and from 320px wide.
- [ ] It's tested in Chrome, Firefox and Safari, including on a phone.
- [ ] `npm run check` and `npm run build` pass.

### Alternatives considered

| Option                           | Advantages                                  | Why it isn't the plan                                                      |
| -------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------- |
| Keep the .zip files              | Already works                               | It's slow, and the files can be large and include more private data        |
| Ask for persistent storage       | Browsers are less likely to delete the data | It can be refused, and doesn't help with moving or clearing the data       |
| Use IndexedDB instead            | Better for searching a lot of data          | It's still only in one browser, and can be deleted in the same ways        |
| Use a database and user accounts | Could sync devices and keep online backups  | It needs sign-in, hosting, security, a way to delete data and legal review |

Asking for persistent storage could be added as well, but it doesn't replace
backups. Consider a database if people need automatic syncing. It would also
mean that other people's usernames leave the device, so it needs its own plan.

### Open questions

- Should backups have an optional password? They'd be more private, but couldn't
  be opened if the password was forgotten.
- Should people be able to choose which accounts to back up or restore?
- Should the app remind people to make a backup? If so, how often?
- If two exports have the same account and date but different followers, is
  keeping the existing one enough, or should people choose?
