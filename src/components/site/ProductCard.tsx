import { Link } from "@tanstack/react-router";
import { Eye, Heart, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { availability, effectivePrice, formatINR, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Tilt, TiltSheen } from "@/components/motion/Tilt";
import { QuickView } from "./QuickView";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useStore();
  const wished = isWishlisted(product.slug);
  const avail = availability(product);
  const onSale = product.salePrice !== undefined;
  const [quick, setQuick] = useState(false);

  return (
    <article className="group relative flex flex-col">
      <Tilt max={5} surfaceClassName="rounded-lg">
      <div className="relative isolate aspect-square overflow-hidden rounded-lg bg-card">
        <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={product.name} className="block h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            width={600}
            height={600}
            loading={priority ? "eager" : "lazy"}
            className="tilt-parallax h-full w-full object-cover"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt=""
              aria-hidden
              width={600}
              height={600}
              loading="lazy"
              className="tilt-parallax absolute inset-0 h-full w-full object-cover opacity-0 group-hover:opacity-100"
            />
          )}
        </Link>
        <TiltSheen />

        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {avail === "sold-out" ? (
            <Badge tone="muted">Sold out</Badge>
          ) : onSale ? (
            <Badge tone="gold">Sale</Badge>
          ) : product.isNew ? (
            <Badge tone="navy">New</Badge>
          ) : product.isBestseller ? (
            <Badge tone="ivory">Bestseller</Badge>
          ) : null}
        </div>

        <button
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wished}
          onClick={() => {
            toggleWishlist(product.slug);
            toast(wished ? "Removed from wishlist" : "Saved to your wishlist", { description: product.name });
          }}
          className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full bg-card/90 text-primary transition-colors hover:text-gold"
        >
          <Heart className={cn("size-4", wished && "fill-gold text-gold")} strokeWidth={1.5} />
        </button>

        <div className="absolute inset-x-3 bottom-3 flex gap-2 transition-all duration-300 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-within:translate-y-0 lg:focus-within:opacity-100">
          {avail !== "sold-out" && (
            <button
              onClick={() => {
                addToCart(product.slug);
                setCartOpen(true);
              }}
              className="eyebrow flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-2 text-primary-foreground transition-colors hover:bg-navy-deep"
            >
              <Plus className="size-3.5 shrink-0" /> <span className="truncate">Add to bag</span>
            </button>
          )}
          <button
            onClick={() => setQuick(true)}
            aria-label={`Quick view ${product.name}`}
            title="Quick view"
            className="ml-auto grid size-11 shrink-0 cursor-pointer place-items-center rounded-md bg-card/95 text-primary transition-colors hover:text-gold"
          >
            <Eye className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
      </Tilt>
      <QuickView product={product} open={quick} onOpenChange={setQuick} />

      <div className="pt-4 text-center">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="font-display text-xl leading-tight text-primary transition-colors hover:text-gold">
          {product.name}
        </Link>
        <p className="mt-1.5 flex items-center justify-center gap-2 text-sm">
          <span className="font-medium text-foreground">{formatINR(effectivePrice(product))}</span>
          {onSale && <span className="text-muted-foreground line-through">{formatINR(product.price)}</span>}
        </p>
        {product.isDemo && <p className="mt-1 text-[10px] tracking-[0.2em] text-muted-foreground uppercase">Demo price</p>}
      </div>
    </article>
  );
}

function Badge({ tone, children }: { tone: "gold" | "navy" | "ivory" | "muted"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "eyebrow rounded-xs px-2.5 py-1 text-[9px]",
        tone === "gold" && "bg-gold text-navy",
        tone === "navy" && "bg-primary text-primary-foreground",
        tone === "ivory" && "bg-background text-primary",
        tone === "muted" && "bg-muted text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square rounded-lg bg-muted" />
      <div className="mx-auto mt-4 h-5 w-2/3 rounded-xs bg-muted" />
      <div className="mx-auto mt-2 h-4 w-1/3 rounded-xs bg-muted" />
    </div>
  );
}
