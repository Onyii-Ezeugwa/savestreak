"use client";

import { APP_NAV } from "@/components/app-nav";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function PageFooterNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="More pages"
      className="mt-10 space-y-3 rounded-3xl border border-line bg-card p-3"
    >
      {APP_NAV.map((group) => (
        <div key={group.label} className="flex flex-wrap items-center gap-2">
          <p className="w-full text-xs font-bold uppercase tracking-[0.16em] text-teal sm:w-28">
            {group.label}
          </p>
          {group.links.map((page) => {
            const current =
              pathname === page.href || pathname.startsWith(`${page.href}/`);
            return (
              <Link
                key={page.href}
                href={page.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex min-w-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition duration-200",
                  current
                    ? "bg-teal/10 text-teal"
                    : "text-ink hover:bg-cream-dark hover:text-teal",
                )}
              >
                <page.icon size={15} className="shrink-0 text-teal" aria-hidden="true" />
                {page.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
