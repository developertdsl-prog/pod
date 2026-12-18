import { redirect } from "next/navigation";

/** The app starts at Login (Figma → Pages and their states). */
export default function Home() {
  redirect("/login");
}
