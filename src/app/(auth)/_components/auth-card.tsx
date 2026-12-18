import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/** Figma: Login popup. 440 px wide, 48/40/40/40 padding, logo, title and a line under it. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-popup bg-white px-6 pb-8 pt-10 shadow-login sm:px-10 sm:pb-10 sm:pt-12">
      <Image src="/brand/logo-color.svg" alt="Brandshipper" width={200} height={27} priority />
      <div className="flex flex-col items-center gap-1.5 text-center">
        <h1 className="type-page text-navy-900">{title}</h1>
        {subtitle && <p className="type-15 text-grey-600">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

/** "Don't have an account? Sign up" row at the bottom of the card. */
export function AuthSwitch({ text, linkText, href, onClick }: { text: string; linkText: string; href?: string; onClick?: () => void }) {
  return (
    <p className="flex gap-1.5 type-14 text-grey-600">
      {text}
      {href ? (
        <Link href={href} className="type-14-bold text-teal-500 hover:text-teal-600">
          {linkText}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className="type-14-bold text-teal-500 hover:text-teal-600">
          {linkText}
        </button>
      )}
    </p>
  );
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
