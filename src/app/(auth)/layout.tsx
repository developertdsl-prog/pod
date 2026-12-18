import Image from "next/image";
import { ParallaxHand } from "./_components/parallax-hand";

/** Login, Sign up and password screens: a card over the full-screen brand photo. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-teal-500 px-4 py-16">
      <Image src="/images/login-background.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
      <ParallaxHand />
      <main className="relative z-10 w-full max-w-[440px]">{children}</main>
    </div>
  );
}
