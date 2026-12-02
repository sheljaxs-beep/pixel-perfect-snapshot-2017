import { useCatalog } from "@/lib/catalog-context";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { images } from "@/lib/catalog";

export const Route = createFileRoute("/collections/")({
  head: () => ({
    meta: [
      { title: "Signature Collections | STEILZA" },
      { name: "description", content: "Botanical Dreams, Ocean Whispers, Golden Aura and more — explore STEILZA's signature resin art collections." },
      { property: "og:title", content: "Signature Collections | STEILZA" },
      { property: "og:description", content: "Six stories, poured by hand." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Collections,
});

function Collections() {
  const { collections, products } = useCatalog();
  return (
    <>
      <PageHero eyebrow="Signature collections" title="Six Stories, Poured by Hand" intro="Each collection begins with a single inspiration — then becomes something you can wear." image={images.storyArtisan} crumbs={[{ label: "Collections" }]} />
      <section className="container-lux grid gap-x-8 gap-y-16 py-20 md:grid-cols-2 md:py-28">
        {collections.map((c, i) => {
          const count = products.filter((p) => p.collection === c.slug).length;
          return (
            <Link key={c.slug} to="/collections/$slug" params={{ slug: c.slug }} className={"group block " + (i % 2 === 1 ? "md:mt-24" : "")}>
              <div className="arch-soft shadow-arch relative isolate aspect-[4/5] overflow-hidden bg-card">
                <img src={c.image} alt={c.name} width={1024} height={1280} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              </div>
              <p className="eyebrow mt-6 text-gold">
                0{i + 1} · {count} {count === 1 ? "piece" : "pieces"}
              </p>
              <h2 className="mt-2 font-display text-4xl group-hover:text-gold">{c.name}</h2>
              <p className="mt-3 max-w-md text-muted-foreground">{c.description}</p>
              <span className="eyebrow mt-5 inline-flex items-center gap-2 text-primary">
                Explore <ArrowRight className="size-3 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          );
        })}
      </section>
    </>
  );
}
