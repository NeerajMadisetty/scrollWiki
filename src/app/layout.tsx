import type { Metadata, Viewport } from "next";
import { Literata } from "next/font/google";

import { BottomNav } from "@/components/bottom-nav";
import "./globals.css";

// Literata was designed for long reading in e-books; opsz gives a display cut for titles and drop caps.
const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: {
    default: "scrollWiki",
    template: "%s · scrollWiki",
  },
  description:
    "An endless feed of Wikipedia articles, condensed into 5-minute reads.",
  applicationName: "scrollWiki",
  appleWebApp: {
    capable: true,
    title: "scrollWiki",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5efe3" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1915" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${literata.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-serif">
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
