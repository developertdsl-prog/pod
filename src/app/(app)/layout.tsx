import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

/**
 * Page layout (Figma → Documentation → Page layout):
 * header 64 px, left menu 240 px, content 1072 px with 64 px on the sides, footer 274 px.
 * Desktop only. On wider screens the content keeps its width; the header and footer stretch.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh min-w-[1440px] flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="w-[1200px] shrink-0 px-16 pb-14 pt-10">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
