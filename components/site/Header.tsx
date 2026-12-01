import Link from "next/link";
import { Suspense } from "react";
import { UtcMark } from "@/components/brand/UtcMark";
import { CurrentMobileNav, MobileNav } from "./MobileNav";
import { CurrentNavLinks, NavLinks } from "./NavLinks";
import { ScrollHeader } from "./ScrollHeader";
import { ThemeToggle } from "./ThemeToggle";

// -mb-5 (the --chip size) slides the page up under the header, so the chipped
// corners show the hero behind them instead of an empty notch.
export function Header() {
  return (
    <ScrollHeader>
      <Link href="/" aria-label="UOWD Tech Club home" className="site-brand text-cobalt" data-intro-target>
        <UtcMark className="h-8 w-auto" />
      </Link>
      <div className="site-header-actions flex items-center gap-9">
        <nav aria-label="Main">
          {/* usePathname can suspend on dynamic routes under cacheComponents. */}
          <Suspense fallback={<NavLinks activeHref={null} />}>
            <CurrentNavLinks />
          </Suspense>
        </nav>
        <ThemeToggle />
        {/* Small screens: the links move into a menu sheet (see MobileNav.css). */}
        <Suspense fallback={<MobileNav activeHref={null} />}>
          <CurrentMobileNav />
        </Suspense>
      </div>
    </ScrollHeader>
  );
}
