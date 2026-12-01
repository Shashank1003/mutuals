"use client";

import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  type CategoryFile,
  deleteUpload,
  loadUpload,
  saveUpload,
  type Upload,
} from "@/lib/category-files-storage";
import { combineUploads } from "@/lib/combine-uploads";
import { type ExportDetails, formatExportDate } from "@/lib/export-details";
import {
  addSnapshot,
  createSnapshot,
  deleteHistory,
  type FollowerSnapshot,
  isSameExport,
  loadHistory,
  removeSnapshot,
  updateHistory,
} from "@/lib/follower-history";

interface CategoryFilesState {
  /** Whether saved data is still being loaded, such as after a refresh. */
  isLoading: boolean;
  /** The current upload's archive names. Empty if nothing's been uploaded. */
  fileNames: string[];
  /** `null` if nothing has been uploaded. */
  categoryFiles: CategoryFile[] | null;
  /** `null` if the current upload isn't in the history. */
  details: ExportDetails | null;
  /** Whether the current upload will still be there after a refresh. */
  isSaved: boolean;
  /** The followers in each export, newest first. */
  history: FollowerSnapshot[];
  /** Whether the history will still be there after a refresh. */
  isHistorySaved: boolean;
  /** What happened to the last change, if it might be unexpected. */
  notice: string | null;
}

interface CategoryFilesContextValue extends CategoryFilesState {
  /** Whether there's an upload, even if it has no files to show. */
  hasUpload: boolean;
  /**
   * Adds an export to the history if it has details, and shows it unless it's
   * older than the current one. Finishes once it's been saved, if it can be.
   */
  addUpload: (upload: Upload) => Promise<void>;
  /**
   * Adds another part of the current export. Returns a message to show if it
   * isn't added, or `null` if it is. Finishes once it's been saved, if it can be.
   */
  addPart: (part: Upload) => Promise<string | null>;
  /** Keeps the history. Returns whether the current upload was removed. */
  removeUpload: () => Promise<boolean>;
  removeFromHistory: (details: ExportDetails) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const INITIAL_STATE: CategoryFilesState = {
  isLoading: true,
  fileNames: [],
  categoryFiles: null,
  details: null,
  isSaved: false,
  history: [],
  isHistorySaved: false,
  notice: null,
};

const CategoryFilesContext = createContext<CategoryFilesContextValue | null>(
  null,
);

/**
 * Shares the current upload and the follower history between pages. They're
 * saved in this browser, so they're still there after a refresh.
 */
export function CategoryFilesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(INITIAL_STATE);
  const [changeState] = useState(() => createStateQueue(setState));

  // Saved data is only in the browser, so it can't be part of the HTML. This is
  // first in the queue, so every other change waits for it.
  useEffect(() => {
    void changeState(async ({ isLoading }) => (isLoading ? loadState() : {}));
  }, [changeState]);

  const actions = useMemo(
    () => ({
      async addUpload(upload: Upload) {
        await changeState((current) => getUploadChanges(current, upload));
      },

      async addPart(part: Upload) {
        let message: string | null = null;

        await changeState(async (current) => {
          const { fileNames, categoryFiles, details } = current;

          if (!categoryFiles) {
            return getUploadChanges(current, part);
          }

          const result = combineUploads(
            { fileNames, categoryFiles, details },
            part,
          );

          if (result.status === "error") {
            message = result.message;
            return {};
          }

          return getCombinedChanges(current, result.upload);
        });

        return message;
      },

      async removeUpload() {
        const { categoryFiles } = await changeState(async ({ isSaved }) => {
          // If it wasn't saved, it only needs to be removed from memory.
          if (!(await deleteUpload()) && isSaved) {
            return {};
          }

          return {
            fileNames: [],
            categoryFiles: null,
            details: null,
            isSaved: false,
            notice: null,
          };
        });

        return categoryFiles === null;
      },

      async removeFromHistory(removed: ExportDetails) {
        await changeState(async (current) => ({
          ...(await updateHistory(current.history, (history) =>
            removeSnapshot(history, removed),
          )),
          ...(current.details && isSameExport(current.details, removed)
            ? await forgetDetails(current)
            : {}),
          notice: null,
        }));
      },

      async clearHistory() {
        await changeState(async (current) => {
          if (!(await deleteHistory())) {
            return {
              notice:
                "Your history couldn't be deleted. To delete it, clear this site's data in your browser's settings.",
            };
          }

          return {
            ...(await forgetDetails(current)),
            history: [],
            isHistorySaved: true,
            notice: null,
          };
        });
      },
    }),
    [changeState],
  );

  const value = useMemo(
    () => ({ ...state, ...actions, hasUpload: state.categoryFiles !== null }),
    [state, actions],
  );

  return <CategoryFilesContext value={value}>{children}</CategoryFilesContext>;
}

export function useCategoryFiles() {
  const value = use(CategoryFilesContext);

  if (!value) {
    throw new Error(
      "useCategoryFiles must be used inside CategoryFilesProvider.",
    );
  }

  return value;
}

/**
 * Makes changes one at a time, each starting from the latest state. Saving is
 * slow enough for something else to change, such as the file being removed
 * while another is uploaded, and starting from old state would undo that.
 */
function createStateQueue(setState: (state: CategoryFilesState) => void) {
  let current = INITIAL_STATE;
  let queue: Promise<unknown> = Promise.resolve();

  return (
    getChanges: (
      current: CategoryFilesState,
    ) => Promise<Partial<CategoryFilesState>>,
  ) => {
    const change = queue.then(async () => {
      current = { ...current, ...(await getChanges(current)) };
      setState(current);
      return current;
    });

    // If a change fails, the ones after it still need to happen.
    queue = change.catch(() => undefined);
    return change;
  };
}

async function getUploadChanges(
  current: CategoryFilesState,
  upload: Upload,
): Promise<Partial<CategoryFilesState>> {
  const { categoryFiles, details } = upload;
  const snapshot = details && createSnapshot(categoryFiles, details);
  const historyChanges = snapshot
    ? await updateHistory(current.history, (history) =>
        addSnapshot(history, snapshot),
      )
    : {};

  if (
    details &&
    current.details?.account === details.account &&
    details.date < current.details.date
  ) {
    const date = formatExportDate(details.date);
    return {
      ...historyChanges,
      notice: snapshot
        ? `Your ${date} export was added to your history. You're still seeing your newer one from ${formatExportDate(current.details.date)}.`
        : `Your ${date} export wasn't added to your history, because its followers are missing or couldn't be read.`,
    };
  }

  // Without a snapshot, it isn't in the history. Keeping its details would stop
  // an older export that works from replacing it.
  const newUpload = { ...upload, details: snapshot && details };

  return {
    ...historyChanges,
    ...newUpload,
    isSaved: await saveUpload(newUpload),
    notice: null,
  };
}

async function getCombinedChanges(
  current: CategoryFilesState,
  upload: Upload,
): Promise<Partial<CategoryFilesState>> {
  const { fileNames, categoryFiles, details } = upload;
  const snapshot = details && createSnapshot(categoryFiles, details);
  const oldDetails = current.details;
  let historyChanges = {};

  if (snapshot) {
    historyChanges = await updateHistory(current.history, (history) =>
      addSnapshot(history, snapshot),
    );
  } else if (oldDetails) {
    // This part showed that some followers are missing, so the snapshot that
    // was made without it is wrong.
    historyChanges = await updateHistory(current.history, (history) =>
      removeSnapshot(history, oldDetails),
    );
  }

  const newUpload = { ...upload, details: snapshot && details };

  return {
    ...historyChanges,
    ...newUpload,
    isSaved: await saveUpload(newUpload),
    notice: `“${fileNames.at(-1)}” was added. Your lists now use ${fileNames.length} .zip files.`,
  };
}

async function loadState(): Promise<CategoryFilesState> {
  const [upload, historyState] = await Promise.all([
    loadUpload(),
    loadHistory().then(
      (history) => ({ history, isHistorySaved: true }),
      (error: unknown) => {
        console.warn("Couldn't load the history:", error);
        return { history: [], isHistorySaved: false };
      },
    ),
  ]);

  return {
    isLoading: false,
    fileNames: upload?.fileNames ?? [],
    categoryFiles: upload?.categoryFiles ?? null,
    details: upload?.details ?? null,
    isSaved: upload !== null,
    ...historyState,
    notice: null,
  };
}

/**
 * Forgets the current upload's details once it's not in the history. Otherwise,
 * if its date was wrong, exports that are really newer could look older.
 */
async function forgetDetails({ fileNames, categoryFiles }: CategoryFilesState) {
  return {
    details: null,
    isSaved:
      categoryFiles !== null &&
      (await saveUpload({ fileNames, categoryFiles, details: null })),
  };
}
