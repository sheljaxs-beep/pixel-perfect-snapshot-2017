import { Link } from "@tanstack/react-router";
import { Heart, Plus } from "lucide-react";
import { toast } from "sonner";
import { availability, effectivePrice, formatINR, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useStore();
  const wished = isWishlisted(product.slug);
  const avail = availability(product);
  const onSale = product.salePrice !== undefined;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-card">
        <Link to="/product/$slug" params={{ slug: product.slug }} aria-label={product.name} className="block h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            width={600}
            height={600}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.04]"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt=""
              aria-hidden
              width={600}
              height={600}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          )}
        </Link>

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

        {avail !== "sold-out" && (
          <button
            onClick={() => {
              addToCart(product.slug);
              setCartOpen(true);
            }}
            className="eyebrow absolute inset-x-3 bottom-3 flex h-11 cursor-pointer items-center justify-center gap-2 bg-primary text-primary-foreground transition-all duration-300 hover:bg-navy-deep lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-visible:translate-y-0 lg:focus-visible:opacity-100"
          >
            <Plus className="size-3.5" /> Add to bag
          </button>
        )}
      </div>

      <div className="pt-4 text-center">
        <Link to="/product/$slug" params={{ slug: product.slug }} className="font-display text-xl leading-tight text-primary transition-colors hover:text-gold">
          {product.name}
        </Link>
        <p className="mt-1.5 flex items-center justify-center gap-2 text-sm">
          <span className="font-medium text-foreground">{formatINR(effectivePrice(product))}</span>
          {onSale && <span className="text-muted-foreground line-through">{formatINR(product.price)}</span>}
        </p>
        <p className="mt-1 text-[10px] tracking-[0.2em] text-muted-foreground uppercase">Demo price</p>
      </div>
    </article>
  );
}

function Badge({ tone, children }: { tone: "gold" | "navy" | "ivory" | "muted"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "eyebrow px-2.5 py-1 text-[9px]",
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
      <div className="aspect-square bg-muted" />
      <div className="mx-auto mt-4 h-5 w-2/3 bg-muted" />
      <div className="mx-auto mt-2 h-4 w-1/3 bg-muted" />
    </div>
  );
}
