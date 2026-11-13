import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function CartDrawer() {
  const { cartOpen, setCartOpen, cartItems, subtotal, setQty, removeFromCart, cartCount } = useStore();

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-6 py-5 text-left">
          <SheetTitle className="font-display text-2xl font-normal text-primary">Your Bag ({cartCount})</SheetTitle>
          <SheetDescription className="sr-only">Items in your shopping bag</SheetDescription>
        </SheetHeader>

        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag className="size-10 text-gold" strokeWidth={1} />
            <p className="font-display text-2xl text-primary">Your bag is empty</p>
            <p className="text-sm text-muted-foreground">Find a piece of art you'll love wearing.</p>
            <Button variant="navy" size="lg" asChild onClick={() => setCartOpen(false)}>
              <Link to="/shop">Shop collection</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {cartItems.map(({ product, qty, lineTotal }) => (
                <li key={product.slug} className="flex gap-4 py-5">
                  <img src={product.images[0]} alt={product.name} width={88} height={88} className="size-22 shrink-0 rounded-sm bg-card object-cover" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to="/product/$slug"
                        params={{ slug: product.slug }}
                        onClick={() => setCartOpen(false)}
                        className="font-display text-lg leading-tight text-primary hover:text-gold"
                      >
                        {product.name}
                      </Link>
                      <button
                        aria-label={`Remove ${product.name}`}
                        onClick={() => removeFromCart(product.slug)}
                        className="cursor-pointer text-muted-foreground hover:text-primary"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{product.sku}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <QtyStepper value={qty} max={product.stock} onChange={(n) => setQty(product.slug, n)} label={product.name} />
                      <span className="text-sm font-medium">{formatINR(lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="m-3 space-y-4 rounded-lg border border-border bg-card px-5 py-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-muted-foreground">Subtotal</span>
                <span className="font-display text-2xl text-primary">{formatINR(subtotal)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Shipping and coupon codes are applied at checkout. Prices shown are demo prices.</p>
              <Button variant="navy" size="lg" className="w-full" asChild onClick={() => setCartOpen(false)}>
                <Link to="/cart">View bag &amp; checkout</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function QtyStepper({
  value,
  max,
  onChange,
  label,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="inline-flex items-center overflow-hidden rounded-md border border-input" role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className="grid size-9 cursor-pointer place-items-center text-primary hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className="grid size-9 cursor-pointer place-items-center text-primary hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
