"use client";

import { createContext, type ReactNode, use, useMemo } from "react";

import { useCategoryFiles } from "@/components/category-files-provider";

import { getLists } from "../utils/get-lists";

type Lists = ReturnType<typeof getLists>;

const ListsContext = createContext<Lists | null>(null);

/**
 * Shares the lists between the pages. They're only worked out again after an
 * upload or a change to the history, not each time one is opened.
 */
export function ListsProvider({ children }: { children: ReactNode }) {
  const { categoryFiles, details, history } = useCategoryFiles();
  const lists = useMemo(
    () => getLists({ categoryFiles: categoryFiles ?? [], details }, history),
    [categoryFiles, details, history],
  );

  return <ListsContext value={lists}>{children}</ListsContext>;
}

export function useLists() {
  const lists = use(ListsContext);

  if (!lists) {
    throw new Error("useLists must be used inside ListsProvider.");
  }

  return lists;
}
