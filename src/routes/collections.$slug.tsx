import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ProductListing } from "@/components/site/ProductListing";
import { getCollection, products } from "@/lib/catalog";

export const Route = createFileRoute("/collections/$slug")({
  loader: ({ params }) => {
    const collection = getCollection(params.slug);
    if (!collection) throw notFound();
    return { collection };
  },
  head: ({ loaderData }) => {
    const c = loaderData?.collection;
    const title = c ? `${c.name} Collection | STEILZA` : "Collection | STEILZA";
    const desc = c?.description ?? "A signature STEILZA collection.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CollectionPage,
});

function CollectionPage() {
  const { collection } = Route.useLoaderData();
  const list = products.filter((p) => p.collection === collection.slug);
  return (
    <>
      <PageHero eyebrow="Signature collection" title={collection.name} intro={collection.description} image={collection.image} crumbs={[{ label: "Collections" }, { label: collection.name }]} />
      <ProductListing key={collection.slug} products={list} hide={["collection"]} />
    </>
  );
}
