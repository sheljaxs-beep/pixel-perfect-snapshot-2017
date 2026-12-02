import { useCatalog } from "@/lib/catalog-context";
import { storeCatalogQuery } from "@/lib/catalog-query";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Heart, Package, RefreshCcw, Star, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { ProductGallery } from "@/components/site/ProductGallery";
import { QtyStepper } from "@/components/site/CartDrawer";
import { SectionHeading } from "@/components/site/SectionHeading";
import {
  availability,
  availabilityLabel,
  effectivePrice,
  formatINR,
  getCategory,
} from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params, context }) => {
    const catalog = await context.queryClient.ensureQueryData(storeCatalogQuery);
    const product = catalog.products.find(item => item.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.product;
    if (!p) return { meta: [{ title: "Piece unavailable | STEILZA" }, { name: "robots", content: "noindex" }] };
    const title = `${p.name} | STEILZA`;
    return {
      meta: [
        { title },
        { name: "description", content: p.description },
        { property: "og:title", content: title },
        { property: "og:description", content: p.description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            sku: p.sku,
            description: p.description,
            brand: { "@type": "Brand", name: "STEILZA" },
            category: getCategory(p.category)?.name,
            offers: {
              "@type": "Offer",
              priceCurrency: "INR",
              price: effectivePrice(p),
              availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            },
          }),
        },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { getCategory, getCollection, relatedProducts } = useCatalog();
  const { product: p } = Route.useLoaderData();
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useStore();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const avail = availability(p);
  const wished = isWishlisted(p.slug);
  const category = getCategory(p.category);
  const collection = getCollection(p.collection);
  const soldOut = avail === "sold-out";

  return (
    <>
      <div className="container-lux pt-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-gold">Home</Link>
          <ChevronRight className="size-3" />
          {category && (
            <>
              <Link to="/shop/$category" params={{ category: category.slug }} className="hover:text-gold">{category.name}</Link>
              <ChevronRight className="size-3" />
            </>
          )}
          <span className="text-foreground">{p.name}</span>
        </nav>
      </div>

      <section className="container-lux grid gap-10 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-14">
        <ProductGallery images={p.images} alt={p.name} />

        <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          {collection && (
            <Link to="/collections/$slug" params={{ slug: collection.slug }} className="eyebrow text-gold hover:text-primary">
              {collection.name}
            </Link>
          )}
          <h1 className="mt-3 font-display text-4xl leading-tight md:text-5xl">{p.name}</h1>
          <p className="mt-2 text-xs text-muted-foreground">SKU {p.sku}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-3xl text-primary">{formatINR(effectivePrice(p))}</span>
            {p.salePrice !== undefined && <span className="text-muted-foreground line-through">{formatINR(p.price)}</span>}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{p.isDemo ? "Demo price · Inclusive of taxes (to be confirmed)" : "Prices in INR"}</p>

          <p className={cn("eyebrow mt-6 flex items-center gap-2", soldOut ? "text-muted-foreground" : avail === "low-stock" ? "text-gold" : "text-primary")}>
            <span className={cn("size-1.5 rounded-full", soldOut ? "bg-muted-foreground" : "bg-gold")} />
            {availabilityLabel[avail]}
            {avail === "low-stock" && ` — ${p.stock} remaining`}
          </p>

          <p className="mt-6 leading-relaxed text-foreground/80">{p.description}</p>

          <div className="mt-6">
            <p className="eyebrow mb-2 text-muted-foreground">Colours</p>
            <p className="text-sm">{p.colours.join(" · ")}</p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {!soldOut && <QtyStepper value={qty} max={p.stock} onChange={setQty} label={p.name} />}
            <Button
              variant="navy"
              size="lg"
              className="min-w-44 flex-1"
              disabled={soldOut}
              onClick={() => {
                addToCart(p.slug, qty);
                setCartOpen(true);
              }}
            >
              {soldOut ? "Sold out" : "Add to bag"}
            </Button>
            <Button
              variant="outline-dark"
              size="icon"
              className="size-12"
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wished}
              onClick={() => {
                toggleWishlist(p.slug);
                toast(wished ? "Removed from wishlist" : "Saved to your wishlist", { description: p.name });
              }}
            >
              <Heart className={cn(wished && "fill-gold text-gold")} />
            </Button>
          </div>
          {!soldOut && (
            <Button
              variant="gold"
              size="lg"
              className="mt-3 w-full"
              onClick={() => {
                addToCart(p.slug, qty);
                navigate({ to: "/cart" });
              }}
            >
              Buy now
            </Button>
          )}

          <ul className="mt-8 grid grid-cols-3 gap-2 rounded-lg border border-border bg-card px-3 py-5 text-center shadow-card text-xs text-muted-foreground">
            <li className="flex flex-col items-center gap-2"><Package className="size-4 text-gold" strokeWidth={1.5} />Gift-ready packaging</li>
            <li className="flex flex-col items-center gap-2"><Truck className="size-4 text-gold" strokeWidth={1.5} />Ships across India</li>
            <li className="flex flex-col items-center gap-2"><RefreshCcw className="size-4 text-gold" strokeWidth={1.5} />Easy returns</li>
          </ul>

          <Accordion type="multiple" defaultValue={["specs"]} className="mt-2">
            <AccordionItem value="specs">
              <AccordionTrigger className="eyebrow">Product specifications</AccordionTrigger>
              <AccordionContent>
                <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
                  <dt className="text-muted-foreground">Category</dt><dd>{category?.name}</dd>
                  <dt className="text-muted-foreground">Collection</dt><dd>{collection?.name}</dd>
                  <dt className="text-muted-foreground">Dimensions</dt><dd>{p.dimensions}</dd>
                  <dt className="text-muted-foreground">SKU</dt><dd>{p.sku}</dd>
                </dl>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care">
              <AccordionTrigger className="eyebrow">Material &amp; care</AccordionTrigger>
              <AccordionContent className="space-y-2 text-sm leading-relaxed text-foreground/80">
                <p>{p.material}.</p>
                <p>Store in the pouch provided, away from direct sunlight. Wipe gently with a soft dry cloth and avoid perfume, water and harsh chemicals.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger className="eyebrow">Shipping information</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-foreground/80">
                Shipping rates and delivery times will be shown at checkout. <Link to="/help/$page" params={{ page: "shipping-policy" }} className="underline decoration-gold underline-offset-4">Read the shipping policy</Link>.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="returns">
              <AccordionTrigger className="eyebrow">Return policy</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-foreground/80">
                See our <Link to="/help/$page" params={{ page: "return-policy" }} className="underline decoration-gold underline-offset-4">return policy</Link> for eligibility and how to request a return.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <section className="curve-top curve-bottom bg-card py-20">
        <div className="container-lux">
          <SectionHeading eyebrow="Customer reviews" title="What Customers Say" />
          <div className="mx-auto mt-10 max-w-lg text-center">
            <div className="flex justify-center gap-1 text-gold-light">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-5" strokeWidth={1.25} />
              ))}
            </div>
            <p className="mt-4 text-muted-foreground">No reviews yet. Verified reviews from customers who purchase this piece will appear here.</p>
          </div>
        </div>
      </section>

      <section className="container-lux py-24">
        <SectionHeading eyebrow="You may also love" title="Related Pieces" />
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
          {relatedProducts(p).map((r) => (
            <ProductCard key={r.slug} product={r} />
          ))}
        </div>
      </section>
    </>
  );
}
