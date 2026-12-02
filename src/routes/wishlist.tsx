import { useCatalog } from "@/lib/catalog-context";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/PageHero";
import { ProductCard } from "@/components/site/ProductCard";

import { useStore } from "@/lib/store";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Your Wishlist | STEILZA" },
      { name: "description", content: "Pieces you've saved at STEILZA." },
      { property: "og:title", content: "Wishlist | STEILZA" },
      { property: "og:description", content: "Your saved STEILZA pieces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Wishlist,
});

function Wishlist() {
  const { getProduct } = useCatalog();
  const { wishlist } = useStore();
  const items = wishlist.map(getProduct).filter((p) => p !== undefined);
  return (
    <>
      <PageHero eyebrow="Saved for later" title="Your Wishlist" crumbs={[{ label: "Wishlist" }]} />
      <section className="container-lux py-16 md:py-24">
        {items.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Heart className="size-10 text-gold" strokeWidth={1} />
            <p className="mt-6 font-display text-3xl text-primary">Nothing saved yet</p>
            <p className="mt-3 text-muted-foreground">Tap the heart on any piece to keep it here.</p>
            <Button variant="navy" size="lg" className="mt-8" asChild>
              <Link to="/shop">Explore jewellery</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
