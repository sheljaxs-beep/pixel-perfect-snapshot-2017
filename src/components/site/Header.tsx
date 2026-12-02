import { useAuth } from "@/lib/auth";
import { useCatalog } from "@/lib/catalog-context";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Wordmark } from "./Logo";
import { SearchOverlay } from "./SearchOverlay";
import { CartDrawer } from "./CartDrawer";

type Mega = "shop" | "collections" | null;

const navLink =
  "eyebrow relative whitespace-nowrap py-2 tracking-[0.16em] text-on-navy transition-colors hover:text-gold after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 hover:after:scale-x-100 data-[status=active]:text-gold";

export function Header() {
  const { categories, collections, newArrivals, siteSettings } = useCatalog();
  const { user } = useAuth();
  const [mega, setMega] = useState<Mega>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { cartCount, wishlist, setCartOpen } = useStore();
  const featured = newArrivals()[0];

  return (
    <>
      <div className="bg-navy-deep py-2 text-center">
        <p className="eyebrow container-lux text-[9px] tracking-[0.16em] text-gold-light sm:text-[10px] sm:tracking-[0.24em]">{siteSettings.announcement}</p>
      </div>
      <header className="sticky top-0 z-40 border-b border-navy-line bg-navy" onMouseLeave={() => setMega(null)}>
        <div className="container-lux grid h-18 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 xl:grid-cols-[auto_1fr_auto] xl:gap-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="-ml-2 grid size-10 shrink-0 cursor-pointer place-items-center text-on-navy hover:text-gold xl:hidden"
            >
              <Menu className="size-5" strokeWidth={1.5} />
            </button>
            <Wordmark className="hidden xl:inline-flex" />
          </div>
          <Wordmark className="xl:hidden" />

          <nav aria-label="Main" className="hidden items-center justify-center gap-5 xl:flex 2xl:gap-7">
            <Link to="/" className={navLink} activeOptions={{ exact: true }} onMouseEnter={() => setMega(null)}>
              Home
            </Link>
            <span onMouseEnter={() => setMega("shop")} className="flex items-center">
              <Link to="/shop" className={cn(navLink, "flex items-center gap-1")} activeOptions={{ exact: true }} onFocus={() => setMega("shop")}>
                Shop All <ChevronDown className="size-3" />
              </Link>
            </span>
            {categories.map((c) => (
              <Link
                key={c.slug}
                to="/shop/$category"
                params={{ category: c.slug }}
                className={navLink}
                onMouseEnter={() => setMega(null)}
              >
                {c.name}
              </Link>
            ))}
            <span onMouseEnter={() => setMega("collections")} className="flex items-center">
              <Link to="/collections" className={cn(navLink, "flex items-center gap-1")} onFocus={() => setMega("collections")}>
                Collections <ChevronDown className="size-3" />
              </Link>
            </span>
            <Link to="/our-story" className={navLink} onMouseEnter={() => setMega(null)}>
              Our Story
            </Link>
          </nav>

          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <IconButton label="Search" onClick={() => setSearchOpen(true)}>
              <Search className="size-[18px]" strokeWidth={1.5} />
            </IconButton>
            <Link to={user ? "/admin" : "/auth"} aria-label={user ? "Store dashboard" : "Admin sign in"} className="hidden size-10 place-items-center text-on-navy hover:text-gold sm:grid">
              <User className="size-[18px]" strokeWidth={1.5} />
            </Link>
            <Link to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`} className="relative grid size-10 place-items-center text-on-navy hover:text-gold">
              <Heart className="size-[18px]" strokeWidth={1.5} />
              <Count n={wishlist.length} />
            </Link>
            <IconButton label={`Shopping bag, ${cartCount} items`} onClick={() => setCartOpen(true)}>
              <BagIcon count={cartCount} />
              <Count n={cartCount} />
            </IconButton>
          </div>
        </div>

        {/* Desktop mega menu */}
        <div
          className={cn(
            "absolute inset-x-0 top-full hidden rounded-b-xl border-t border-navy-line bg-navy shadow-lift transition-all duration-300 xl:block",
            mega ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
          )}
        >
          {mega === "shop" && (
            <div className="container-lux grid grid-cols-[1fr_1fr_320px] gap-12 py-10">
              <div>
                <p className="eyebrow mb-5 text-gold">Shop by category</p>
                <ul className="space-y-3">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link to="/shop/$category" params={{ category: c.slug }} onClick={() => setMega(null)} className="group flex items-baseline gap-3">
                        <span className="font-display text-2xl text-on-navy group-hover:text-gold">{c.name}</span>
                        <span className="text-xs text-on-navy-muted">{c.tagline}</span>
                      </Link>
                    </li>
                  ))}
                  <li className="pt-2">
                    <Link to="/shop" onClick={() => setMega(null)} className="eyebrow text-gold-light underline decoration-gold underline-offset-8 hover:text-gold">
                      View all jewellery
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="eyebrow mb-5 text-gold">Signature collections</p>
                <ul className="space-y-3">
                  {collections.map((c) => (
                    <li key={c.slug}>
                      <Link to="/collections/$slug" params={{ slug: c.slug }} onClick={() => setMega(null)} className="text-sm text-on-navy-muted hover:text-gold">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              {featured && (
                <Link to="/product/$slug" params={{ slug: featured.slug }} onClick={() => setMega(null)} className="group block">
                  <div className="aspect-[4/3] overflow-hidden rounded-lg">
                    <img src={featured.images[0]} alt={featured.name} width={320} height={240} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <p className="eyebrow mt-4 text-gold">Just arrived</p>
                  <p className="mt-1 font-display text-xl text-on-navy">{featured.name}</p>
                </Link>
              )}
            </div>
          )}
          {mega === "collections" && (
            <div className="container-lux grid grid-cols-6 gap-5 py-10">
              {collections.map((c) => (
                <Link key={c.slug} to="/collections/$slug" params={{ slug: c.slug }} onClick={() => setMega(null)} className="group block">
                  <div className="aspect-square overflow-hidden rounded-lg">
                    <img src={c.image} alt={c.name} width={220} height={220} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <p className="mt-3 font-display text-lg text-on-navy group-hover:text-gold">{c.name}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Mobile menu */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[88%] max-w-sm overflow-y-auto border-navy-line bg-navy p-0 text-on-navy [&>button]:text-on-navy [&>button]:data-[state=open]:bg-transparent">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
          <div className="border-b border-navy-line px-6 py-6">
            <Wordmark />
          </div>
          <nav aria-label="Mobile" className="flex flex-col px-6 py-4">
            {[
              { to: "/" as const, label: "Home" },
              { to: "/shop" as const, label: "Shop All" },
            ].map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="border-b border-navy-line py-4 font-display text-2xl hover:text-gold">
                {l.label}
              </Link>
            ))}
            <p className="eyebrow pt-6 pb-2 text-gold">Categories</p>
            {categories.map((c) => (
              <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} onClick={() => setMobileOpen(false)} className="py-2.5 text-on-navy-muted hover:text-gold">
                {c.name}
              </Link>
            ))}
            <p className="eyebrow pt-6 pb-2 text-gold">Collections</p>
            {collections.map((c) => (
              <Link key={c.slug} to="/collections/$slug" params={{ slug: c.slug }} onClick={() => setMobileOpen(false)} className="py-2.5 text-on-navy-muted hover:text-gold">
                {c.name}
              </Link>
            ))}
            <div className="mt-6 border-t border-navy-line">
              {[
                { to: "/our-story" as const, label: "Our Story" },
                { to: "/account" as const, label: "Account" },
                { to: "/wishlist" as const, label: "Wishlist" },
                { to: "/contact" as const, label: "Contact" },
              ].map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="block border-b border-navy-line py-4 font-display text-xl hover:text-gold">
                  {l.label}
                </Link>
              ))}
            </div>
          </nav>
        </SheetContent>
      </Sheet>

      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} />
      <CartDrawer />
    </>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button aria-label={label} onClick={onClick} className="relative grid size-10 cursor-pointer place-items-center text-on-navy transition-colors hover:text-gold">
      {children}
    </button>
  );
}

function Count({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span className="absolute top-1 right-0.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] leading-4 font-semibold text-navy">
      {n}
    </span>
  );
}

/** Bag icon that gives a small bounce whenever something is added. */
function BagIcon({ count }: { count: number }) {
  const prev = useRef(count);
  const since = useRef(0);
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (!since.current) since.current = Date.now();
    // Ignore the jump from restoring a saved bag right after the page loads.
    if (count > prev.current && Date.now() - since.current > 1000) setBump((b) => b + 1);
    prev.current = count;
  }, [count]);
  return (
    <span key={bump} className={cn("inline-grid", bump > 0 && "animate-bag-bump")}>
      <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
    </span>
  );
}
