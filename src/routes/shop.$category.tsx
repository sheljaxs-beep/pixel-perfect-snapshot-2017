import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ProductListing } from "@/components/site/ProductListing";
import { getCategory, products } from "@/lib/catalog";

export const Route = createFileRoute("/shop/$category")({
  loader: ({ params }) => {
    const category = getCategory(params.category);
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
  const { category } = Route.useLoaderData();
  const list = products.filter((p) => p.category === category.slug);
  return (
    <>
      <PageHero eyebrow={category.tagline} title={category.name} image={category.image} crumbs={[{ label: "Shop" }, { label: category.name }]} />
      <ProductListing key={category.slug} products={list} hide={["category"]} />
    </>
  );
}
