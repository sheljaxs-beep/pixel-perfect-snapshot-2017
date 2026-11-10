import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/PageHero";
import { FullLogo } from "@/components/site/Logo";
import { getProduct, images } from "@/lib/catalog";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "Our Story — Artistry You Can Wear | STEILZA" },
      { name: "description", content: "At STEILZA, every creation begins with imagination. Discover how we turn colour, botanicals and texture into handcrafted resin jewellery." },
      { property: "og:title", content: "Our Story | STEILZA" },
      { property: "og:description", content: "More than jewellery. A form of art." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OurStory,
});

const steps = [
  { n: "01", title: "Imagine", body: "Every piece starts as a feeling — a garden in bloom, the colour of the sea at dusk, a sky full of stars." },
  { n: "02", title: "Compose", body: "Pressed flowers, pigments and gold leaf are arranged by hand, one tiny element at a time." },
  { n: "03", title: "Pour", body: "Resin is poured in careful layers and left to cure, capturing the composition in light." },
  { n: "04", title: "Finish", body: "Each piece is shaped, polished and fitted by hand before it's wrapped for you." },
];

function OurStory() {
  return (
    <>
      <PageHero eyebrow="Our story" title="More Than Jewellery. A Form of Art." image={images.storyArtisan} crumbs={[{ label: "Our Story" }]} />

      <section className="container-lux grid items-center gap-14 py-24 md:grid-cols-2 md:py-32">
        <div>
          <p className="eyebrow text-gold">Artistry you can wear</p>
          <p className="mt-6 font-display text-3xl leading-snug text-primary md:text-4xl">
            At STEILZA, every creation begins with imagination.
          </p>
          <p className="mt-8 text-lg leading-relaxed text-foreground/80">
            We transform colours, textures and artistic inspiration into distinctive jewellery pieces. Each design celebrates individuality and brings a little piece of art into everyday life.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <img src={getProduct("botanical-bloom-earrings")?.images[0]} alt="Botanical Bloom Earrings" width={600} height={800} loading="lazy" className="aspect-[3/4] w-full object-cover" />
          <img src={getProduct("ocean-whisper-pendant")?.images[0]} alt="Ocean Whisper Pendant" width={600} height={800} loading="lazy" className="mt-12 aspect-[3/4] w-full object-cover" />
        </div>
      </section>

      <section className="bg-navy py-24 md:py-32">
        <div className="container-lux">
          <p className="eyebrow text-center text-gold">How a piece is made</p>
          <h2 className="display-lg mt-4 text-center text-on-navy">From Imagination to Heirloom</h2>
          <div className="mt-16 grid gap-px bg-navy-line sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="bg-navy p-10">
                <p className="font-display text-5xl text-gold">{s.n}</p>
                <h3 className="mt-6 font-display text-2xl text-on-navy">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-on-navy-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-lux flex flex-col items-center py-24 text-center md:py-32">
        <div className="bg-navy p-10">
          <FullLogo className="w-48" />
        </div>
        <h2 className="display-lg mt-12 max-w-2xl">Find the piece that tells your story.</h2>
        <Button variant="navy" size="xl" className="mt-10" asChild>
          <Link to="/shop">Shop the collection</Link>
        </Button>
      </section>
    </>
  );
}
