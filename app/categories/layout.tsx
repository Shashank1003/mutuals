import { ListsProvider } from "@/features/categories/components/lists-provider";

/** Shares the lists, so they aren't worked out again when one is opened. */
export default function CategoriesLayout({
  children,
}: LayoutProps<"/categories">) {
  return <ListsProvider>{children}</ListsProvider>;
}
