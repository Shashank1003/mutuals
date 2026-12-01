"use client";

import { useParams } from "next/navigation";

import { useCategoryFiles } from "@/components/category-files-provider";

import { ListLoading, ListNav } from "./list-nav";
import { useLists } from "./lists-provider";
import { MessageCard } from "./message-card";
import { PeopleList } from "./people-list";

/**
 * Shows the list that's in the URL, such as /categories/fans. It also sets the
 * page's title, because only the browser knows which lists were uploaded.
 */
export function OpenList() {
  const { list: slug } = useParams<{ list: string }>();
  const { isLoading, categoryFiles } = useCategoryFiles();
  const { comparisons, files } = useLists();

  if (isLoading) {
    return (
      <>
        <title>Your connections</title>
        <ListLoading />
      </>
    );
  }

  if (!categoryFiles) {
    return (
      <>
        <title>Nothing uploaded yet</title>
        <ListNav current="Nothing uploaded yet" />
        <MessageCard
          title="Nothing uploaded yet"
          message="Upload your file to see this list."
          href="/"
          linkText="Upload a file"
        />
      </>
    );
  }

  const list = [...comparisons, ...files].find((item) => item.slug === slug);

  if (!list) {
    return (
      <>
        <title>List not found</title>
        <ListNav current="List not found" />
        <MessageCard
          title="List not found"
          message="This list isn't in your upload."
          href="/categories"
          linkText="See your connections"
        />
      </>
    );
  }

  return (
    <>
      <title>{list.title}</title>
      <ListNav current={list.title} />
      <PeopleList key={list.slug} list={list} />
    </>
  );
}
