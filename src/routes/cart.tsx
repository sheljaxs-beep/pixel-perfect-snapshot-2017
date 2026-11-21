import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/PageHero";
import { QtyStepper } from "@/components/site/CartDrawer";
import { effectivePrice, formatINR } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Bag | STEILZA" },
      { name: "description", content: "Review the pieces in your STEILZA shopping bag." },
      { property: "og:title", content: "Your Bag | STEILZA" },
      { property: "og:description", content: "Review your STEILZA shopping bag." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Cart,
});

function Cart() {
  const { cartItems, subtotal, setQty, removeFromCart, cartCount } = useStore();

  return (
    <>
      <PageHero title="Your Bag" crumbs={[{ label: "Bag" }]} />
      <section className="container-lux py-16 md:py-20">
        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <ShoppingBag className="size-10 text-gold" strokeWidth={1} />
            <p className="mt-6 font-display text-3xl text-primary">Your bag is empty</p>
            <Button variant="navy" size="lg" className="mt-8" asChild>
              <Link to="/shop">Shop collection</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
            <ul className="divide-y divide-border border-y border-border">
              {cartItems.map(({ product, qty, lineTotal }) => (
                <li key={product.slug} className="grid grid-cols-[96px_minmax(0,1fr)] gap-5 py-6 sm:grid-cols-[120px_minmax(0,1fr)_auto]">
                  <img src={product.images[0]} alt={product.name} width={120} height={120} className="aspect-square w-full rounded-md bg-card object-cover" />
                  <div className="min-w-0">
                    <Link to="/product/$slug" params={{ slug: product.slug }} className="font-display text-2xl text-primary hover:text-gold">
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">{product.sku} · {formatINR(effectivePrice(product))} each</p>
                    <div className="mt-4 flex items-center gap-4">
                      <QtyStepper value={qty} max={product.stock} onChange={(n) => setQty(product.slug, n)} label={product.name} />
                      <button onClick={() => removeFromCart(product.slug)} className="eyebrow inline-flex cursor-pointer items-center gap-1 text-[10px] text-muted-foreground hover:text-primary">
                        <X className="size-3" /> Remove
                      </button>
                    </div>
                  </div>
                  <p className="col-start-2 font-medium sm:col-start-3 sm:text-right">{formatINR(lineTotal)}</p>
                </li>
              ))}
            </ul>
            <aside className="h-fit rounded-xl border border-border bg-card p-8 shadow-card">
              <h2 className="font-display text-2xl">Order summary</h2>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Items ({cartCount})</dt><dd>{formatINR(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="text-muted-foreground">At checkout</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Coupon</dt><dd className="text-muted-foreground">At checkout</dd></div>
              </dl>
              <div className="mt-6 flex items-baseline justify-between border-t border-border pt-6">
                <span className="eyebrow">Subtotal</span>
                <span className="font-display text-3xl text-primary">{formatINR(subtotal)}</span>
              </div>
              <Button variant="navy" size="lg" className="mt-8 w-full" asChild>
                <Link to="/checkout">Continue to checkout</Link>
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">Preview checkout. Prices shown are demo prices; payment is not available yet.</p>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
