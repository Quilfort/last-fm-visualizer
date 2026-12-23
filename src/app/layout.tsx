import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { GenresProvider } from "@/components/data/GenresProvider";
import { ScrobblesProvider } from "@/components/data/ScrobblesProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import "./globals.css";

// One family; its width axis (62–125) does the work: narrow for numbers, wide for names.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: "Last.fm Visualizer", template: "%s · Last.fm Visualizer" },
  description: "Personal listening stats from a Last.fm scrobble export",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ScrobblesProvider>
          <GenresProvider>
            <SiteHeader />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 pt-8 pb-20 sm:px-6 lg:px-10">
              {children}
            </main>
          </GenresProvider>
        </ScrobblesProvider>
      </body>
    </html>
  );
}
