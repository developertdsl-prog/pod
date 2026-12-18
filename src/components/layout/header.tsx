"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BellIcon, ChevronIcon, TokenIcon, UserIcon } from "@/components/icons";
import { notifications as initialNotifications, user, formatNumber } from "@/lib/data";
import { cn } from "@/lib/cn";
import { HeaderDropdown } from "./dropdown";
import { MobileNav } from "./mobile-nav";

const dotTone = { red: "bg-red-500", green: "bg-green-500", coral: "bg-coral-500", teal: "bg-teal-500" } as const;

/** Figma: Header. 64 px high, full width, on every page. States: notifications, account menu. */
export function Header() {
  const [items, setItems] = useState(initialNotifications);
  const unread = items.filter((n) => n.unread).length;

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 bg-teal-500 px-4 sm:px-6 lg:static lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <MobileNav />
        <Link href="/dashboard" aria-label="Brandshipper dashboard" className="shrink-0">
          <Image src="/brand/logo-white.svg" alt="Brandshipper" width={200} height={27} priority className="h-auto w-[150px] sm:w-[200px]" />
        </Link>
      </div>

      <div className="flex items-center gap-5 sm:gap-8">
        <HeaderDropdown
          label={unread ? `Notifications, ${unread} unread` : "Notifications"}
          width={400}
          button={
            <>
              <BellIcon className="text-white" />
              <span className="hidden md:inline">Notifications</span>
            </>
          }
        >
          {(close) => (
            <div>
              <div className="flex items-center justify-between px-5 py-[18px]">
                <p className="type-17-bold text-navy-900">Notifications</p>
                <button
                  type="button"
                  onClick={() => setItems((all) => all.map((n) => ({ ...n, unread: false })))}
                  className="type-14-bold text-teal-500 hover:text-teal-600 disabled:opacity-45"
                  disabled={unread === 0}
                >
                  Mark all as read
                </button>
              </div>
              <ul>
                {items.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      onClick={() => {
                        setItems((all) => all.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
                        close();
                      }}
                      className={cn("flex gap-3 border-t border-grey-200 px-5 py-3.5 hover:bg-teal-50", n.unread && "bg-teal-50/50")}
                    >
                      <span className={cn("mt-[5px] size-2 shrink-0 rounded-full", dotTone[n.tone])} aria-hidden="true" />
                      <span className="flex flex-col gap-[3px]">
                        <span className={cn("text-navy-900", n.unread ? "type-14-bold" : "type-14-semibold")}>{n.title}</span>
                        <span className="type-13 text-grey-600">{n.text}</span>
                        <span className="type-12 text-grey-600">{n.time}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </HeaderDropdown>

        <HeaderDropdown
          label="My account"
          width={240}
          button={
            <>
              <UserIcon className="text-white" />
              <span className="hidden md:inline">My account</span>
              <ChevronIcon className="text-white" />
            </>
          }
        >
          {(close) => (
            <div>
              <div className="flex flex-col gap-0.5 px-5 py-4">
                <p className="type-15-bold text-navy-900">{user.name}</p>
                <p className="type-13 text-grey-600">{user.email}</p>
              </div>
              <div className="flex items-center gap-2 bg-grey-100 px-5 py-3">
                <TokenIcon />
                <span className="flex-1 type-14-bold text-coral-500">{formatNumber(user.tokens)} tokens</span>
                <Link href="/tokens" onClick={close} className="type-14-bold text-teal-500 hover:text-teal-600">
                  Buy
                </Link>
              </div>
              {[
                { href: "/settings", label: "Settings" },
                { href: "/channels", label: "Channels" },
                { href: "/payments", label: "Payments" },
              ].map((l) => (
                <Link key={l.href} href={l.href} onClick={close} className="block px-5 py-3 type-15-semibold text-navy-900 hover:bg-teal-50">
                  {l.label}
                </Link>
              ))}
              <Link href="/login" onClick={close} className="block border-t border-grey-200 px-5 py-3 type-15-semibold text-red-500 hover:bg-red-50">
                Log out
              </Link>
            </div>
          )}
        </HeaderDropdown>
      </div>
    </header>
  );
}
