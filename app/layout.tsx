import "@/styles/globals.css";

import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";

import { CategoryFilesProvider } from "@/components/category-files-provider";
import { SiteHeader } from "@/components/site-header";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: "Upload your file",
  description: "Choose the .zip file you exported from Instagram.",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  // Matches --background in styles/theme.css. CSS variables don't work here.
  themeColor: "#100a0d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={instrumentSans.variable}>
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
