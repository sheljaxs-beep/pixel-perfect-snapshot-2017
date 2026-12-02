import { useCatalog } from "@/lib/catalog-context";
import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ProductListing } from "@/components/site/ProductListing";
import { images } from "@/lib/catalog";

export const Route = createFileRoute("/shop/")({
  head: () => ({
    meta: [
      { title: "Shop All Resin Art Jewellery | STEILZA" },
      { name: "description", content: "Browse every handcrafted STEILZA piece — resin earrings, pendants, necklaces, rings and bracelets." },
      { property: "og:title", content: "Shop All | STEILZA" },
      { property: "og:description", content: "Every handcrafted STEILZA piece in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ShopAll,
});

function ShopAll() {
  const { products } = useCatalog();
  return (
    <>
      <PageHero eyebrow="The full collection" title="Shop All" intro="Every piece, handcrafted in small batches. Find the one that feels like you." image={images.heroModel} crumbs={[{ label: "Shop All" }]} />
      <ProductListing products={products} />
    </>
  );
}
