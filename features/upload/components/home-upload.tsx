"use client";

import { type ReactNode, useRef, useState } from "react";

import { useCategoryFiles } from "@/components/category-files-provider";
import { PageHeader } from "@/components/headings";
import { cn } from "@/lib/cn";

import { useUploadForm } from "../hooks/use-upload-form";
import { CurrentUpload } from "./current-upload";
import { UploadFormView } from "./upload-form";

interface HomeUploadProps {
  /** Shown below the form. */
  children: ReactNode;
}

/** Shows the upload form or, if there's already an upload, what it is. */
export function HomeUpload({ children }: HomeUploadProps) {
  const { isLoading, hasUpload } = useCategoryFiles();
  const form = useUploadForm(false);
  const [isRemoved, setIsRemoved] = useState(false);
  const statusRef = useRef<HTMLParagraphElement>(null);

  function handleRemoved() {
    setIsRemoved(true);
    // The button is gone, so keep keyboard users at this point in the page.
    statusRef.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <p ref={statusRef} role="status" tabIndex={-1} className="sr-only">
        {isRemoved && !hasUpload && "Your upload was removed."}
      </p>
      {/* After an upload, keep the form until the next page has opened.
          Otherwise, the current upload would appear for a moment. */}
      {hasUpload && !form.isReading ? (
        <CurrentUpload onRemoved={handleRemoved} />
      ) : (
        // Until saved data has loaded, there might be an upload to show instead.
        <div className={cn(isLoading && "invisible")}>
          <PageHeader
            title="Upload your file"
            description="Choose the .zip file you exported from Instagram."
            className="text-center"
          />
          <UploadFormView {...form} />
          {children}
        </div>
      )}
    </>
  );
}
