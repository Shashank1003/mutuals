import "@/styles/globals.css";

import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";

import { CategoryFilesProvider } from "@/components/category-files-provider";
import { SiteHeader } from "@/components/site-header";
import { THEME_SCRIPT } from "@/lib/themes";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: "Upload your file",
  description: "Choose the .zip file you exported from Instagram.",
};

export const viewport: Viewport = {
  // For the default theme, before the styles load. After that, each theme sets
  // its own. lib/themes.ts sets the theme color.
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // THEME_SCRIPT adds the theme to <html> before React loads, so ignore it.
    <html
      lang="en"
      className={instrumentSans.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      {/*
       * Browser extensions such as ColorZilla add attributes to <body> before
       * React loads. This ignores mismatches on <body>'s own attributes and
       * text. Mismatches in the elements inside it are still reported.
       */}
      <body className="font-sans antialiased" suppressHydrationWarning>
        <CategoryFilesProvider>
          <SiteHeader />
          {children}
        </CategoryFilesProvider>
      </body>
    </html>
  );
}
