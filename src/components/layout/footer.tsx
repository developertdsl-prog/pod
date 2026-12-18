import Image from "next/image";
import Link from "next/link";
import { FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/icons";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/create", label: "Product generator" },
  { href: "/designs", label: "Collections" },
  { href: "/orders", label: "Orders" },
  { href: "/settings", label: "Settings" },
  { href: "/payments", label: "Payments" },
];

// TODO: replace with the real Brandshipper social profiles.
const SOCIAL = [
  { href: "https://www.facebook.com/", label: "Facebook", icon: <FacebookIcon /> },
  { href: "https://www.linkedin.com/", label: "LinkedIn", icon: <LinkedinIcon /> },
  { href: "https://www.instagram.com/", label: "Instagram", icon: <InstagramIcon /> },
];

/** Figma: Footer. The same on every page, 274 px high, bird pattern over teal. */
export function Footer() {
  return (
    <footer className="flex flex-col items-center gap-[22px] px-4 bg-teal-footer bg-[url('/images/footer-pattern.png')] bg-size-[318px_auto] bg-repeat pb-9 pt-11">
      <Image src="/brand/logo-bird.svg" alt="" width={64} height={47} />
      <nav aria-label="Footer" className="flex max-w-[798px] flex-wrap justify-center gap-x-6 gap-y-3 md:gap-x-[38px]">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="type-17-semibold text-white hover:underline">
            {l.label}
          </Link>
        ))}
        {/* There is no Reports page yet (see the questions in the Figma file). */}
        <span className="type-17-semibold text-white/70" title="Coming soon">
          Reports
        </span>
      </nav>
      <div className="flex gap-7">
        {SOCIAL.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noreferrer"
            aria-label={s.label}
            className="flex size-10 items-center justify-center rounded-full bg-white text-teal-500 transition-transform hover:scale-105"
          >
            {s.icon}
          </a>
        ))}
        <a
          href="#"
          aria-label="Google+"
          className="flex size-10 items-center justify-center rounded-full bg-white text-[15px] font-extrabold text-teal-500 transition-transform hover:scale-105"
        >
          G+
        </a>
      </div>
      <p className="text-center type-13 text-white/70">© 2026 Brandshipper. All rights reserved</p>
    </footer>
  );
}
