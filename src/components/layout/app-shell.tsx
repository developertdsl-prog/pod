import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

/**
 * Page layout (Figma → Documentation → Page layout):
 * header 64 px, left menu 240 px, content 1072 px with 64 px on the sides, footer 274 px.
 * At 1440 px and wider it matches Figma exactly; the content keeps its width and the header and footer stretch.
 * Narrower screens (not in Figma): the content becomes fluid and, below 1024 px, the menu moves into a drawer.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="w-full min-w-0 max-w-[1200px] px-4 pb-12 pt-6 sm:px-6 md:px-10 md:pt-8 xl:px-16 xl:pb-14 xl:pt-10">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
