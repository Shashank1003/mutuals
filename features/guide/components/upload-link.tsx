"use client";

import Link from "next/link";

import { useCategoryFiles } from "@/components/category-files-provider";

/** If there's an upload, this opens the page for adding another. */
export function UploadLink() {
  const { hasUpload } = useCategoryFiles();

  return (
    <Link
      href={hasUpload ? "/add-export" : "/"}
      className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-pop px-4 font-semibold text-pop-foreground transition-colors hover:bg-pop-soft"
    >
      Upload your file
    </Link>
  );
}
