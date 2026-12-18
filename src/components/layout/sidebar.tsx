"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import { NavChannelsIcon, NavCreateIcon, NavDashboardIcon, NavDesignsIcon, NavGeneratedIcon, NavOrdersIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

const NAV: Array<{ href: string; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }> = [
  { href: "/dashboard", label: "Dashboard", icon: NavDashboardIcon },
  { href: "/create", label: "Create batch", icon: NavCreateIcon },
  { href: "/designs", label: "My designs", icon: NavDesignsIcon },
  { href: "/batches", label: "Generated batches", icon: NavGeneratedIcon },
  { href: "/orders", label: "Orders", icon: NavOrdersIcon },
  { href: "/channels", label: "Channels", icon: NavChannelsIcon },
];

/** Figma: Sidebar. Left menu 240 px wide. Grey icons, teal when active. */
export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main menu" className="w-60 shrink-0 bg-white px-4 py-6">
      <ul className="flex flex-col gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex w-[208px] items-center gap-3 rounded-card px-3.5 py-3 transition-colors",
                  active ? "bg-teal-50 type-15-bold text-teal-500" : "type-15-semibold text-navy-900 hover:bg-grey-100",
                )}
              >
                <Icon className={active ? "text-teal-500" : "text-grey-600"} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
