import { useCatalog } from "@/lib/catalog-context";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { availability, availabilityLabel, effectivePrice, formatINR, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { QtyStepper } from "./CartDrawer";
import { ProductGallery } from "./ProductGallery";

/** Compact product preview in a modal: photos, price, quantity, add to bag and wishlist. */
export function QuickView({ product, open, onOpenChange }: { product: Product; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { getCollection } = useCatalog();
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useStore();
  const [qty, setQty] = useState(1);
  const avail = availability(product);
  const wished = isWishlisted(product.slug);
  const onSale = product.salePrice !== undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto p-0">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="bg-card p-4 md:p-6">
            <ProductGallery images={product.images} alt={product.name} compact />
          </div>
          <div className="flex flex-col p-6 md:p-8">
            <p className="eyebrow text-gold">{getCollection(product.collection)?.name}</p>
            <DialogTitle className="mt-3 font-display text-3xl leading-tight font-normal text-primary md:text-4xl">{product.name}</DialogTitle>
            <p className="mt-4 flex items-baseline gap-3">
              <span className="text-xl text-foreground">{formatINR(effectivePrice(product))}</span>
              {onSale && <span className="text-muted-foreground line-through">{formatINR(product.price)}</span>}
              {product.isDemo && <span className="text-[10px] tracking-[0.2em] text-muted-foreground uppercase">Demo price</span>}
            </p>
            <p className={cn("eyebrow mt-3 text-[10px]", avail === "sold-out" ? "text-destructive" : "text-muted-foreground")}>{availabilityLabel[avail]}</p>
            <DialogDescription className="mt-5 text-sm leading-relaxed text-foreground/80">{product.description}</DialogDescription>
            <div className="mt-auto pt-8">
              {avail !== "sold-out" && (
                <div className="flex items-center gap-3">
                  <QtyStepper value={qty} max={product.stock} onChange={setQty} label={product.name} />
                  <Button
                    variant="default"
                    size="lg"
                    className="flex-1"
                    onClick={() => {
                      addToCart(product.slug, qty);
                      onOpenChange(false);
                      setCartOpen(true);
                    }}
                  >
                    Add to bag
                  </Button>
                </div>
              )}
              <div className="mt-4 flex items-center justify-between gap-4">
                <button
                  onClick={() => {
                    toggleWishlist(product.slug);
                    toast(wished ? "Removed from wishlist" : "Saved to your wishlist", { description: product.name });
                  }}
                  aria-pressed={wished}
                  className="eyebrow inline-flex cursor-pointer items-center gap-2 text-[10px] text-primary hover:text-gold"
                >
                  <Heart className={cn("size-4", wished && "fill-gold text-gold")} strokeWidth={1.5} />
                  {wished ? "Saved" : "Save to wishlist"}
                </button>
                <Link to="/product/$slug" params={{ slug: product.slug }} onClick={() => onOpenChange(false)} className="eyebrow text-[10px] text-gold underline-offset-4 hover:underline">
                  View full details
                </Link>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
