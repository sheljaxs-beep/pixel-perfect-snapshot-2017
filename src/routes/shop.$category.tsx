import { useCatalog } from "@/lib/catalog-context";
import { storeCatalogQuery } from "@/lib/catalog-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ProductListing } from "@/components/site/ProductListing";


export const Route = createFileRoute("/shop/$category")({
  loader: async ({ params, context }) => {
    const catalog = await context.queryClient.ensureQueryData(storeCatalogQuery);
    const category = catalog.categories.find(item => item.slug === params.category);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.category.name;
    const title = name ? `Resin ${name} — Handcrafted | STEILZA` : "Category | STEILZA";
    const desc = name ? `Shop handcrafted resin ${name.toLowerCase()} by STEILZA. ${loaderData.category.tagline}.` : "Handcrafted resin jewellery by STEILZA.";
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
  component: CategoryPage,
});

function CategoryPage() {
  const { products } = useCatalog();
  const { category } = Route.useLoaderData();
  const list = products.filter((p) => p.category === category.slug);
  return (
    <>
      <PageHero eyebrow={category.tagline} title={category.name} image={category.image} crumbs={[{ label: "Shop" }, { label: category.name }]} />
      <ProductListing key={category.slug} products={list} hide={["category"]} />
    </>
  );
}
