import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Cake, Gem, Gift, HandHeart, Instagram, Palette, PartyPopper, Quote, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ProductCard } from "@/components/site/ProductCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { NewsletterForm } from "@/components/site/Newsletter";
import { bestsellers, categories, collections, demoTestimonials, getProduct, images, newArrivals, products, siteSettings } from "@/lib/catalog";

const imageOf = (slug: string) => getProduct(slug)?.images[0] ?? images.heroModel;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "STEILZA — Handcrafted Resin Art Jewellery | Artistry You Can Wear" },
      { name: "description", content: "Discover handcrafted resin jewellery where colours, creativity and craftsmanship become wearable art. Earrings, pendants, necklaces, rings and bracelets." },
      { property: "og:title", content: "STEILZA — Beauty, Crafted Beyond Ordinary" },
      { property: "og:description", content: "Handcrafted resin art jewellery from India. Artistry you can wear." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <Hero />
      <ShopByCategory />
      <NewArrivals />
      <SignatureCollections />
      <Bestsellers />
      <BrandStory />
      <WhySteilza />
      <Gifting />
      <Testimonials />
      <InstagramGallery />
      <NewsletterBand />
    </>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      <img
        src={images.heroModel}
        alt="Model wearing STEILZA pressed-flower resin earrings and pendant"
        width={1920}
        height={896}
        fetchPriority="high"
        className="animate-slow-zoom absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center]"
      />
      <div className="veil-left absolute inset-0 -z-10" />
      <div className="container-lux flex min-h-[min(78vh,720px)] items-center py-24 md:min-h-[min(86vh,820px)]">
        <div className="animate-fade-up max-w-xl">
          <p className="eyebrow text-gold">Handcrafted resin art jewellery</p>
          <h1 className="display-xl mt-6 text-on-navy">
            Beauty, Crafted <em className="font-normal text-gold-light">Beyond</em> Ordinary.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-on-navy-muted md:text-lg">
            Discover handcrafted resin jewellery where colours, creativity and craftsmanship become wearable art.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button variant="gold" size="xl" asChild>
              <Link to="/shop">Shop Collection</Link>
            </Button>
            <Button variant="outline-light" size="xl" asChild>
              <Link to="/our-story">Our Story</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ShopByCategory() {
  return (
    <section className="container-lux py-24 md:py-32">
      <SectionHeading eyebrow="Shop by category" title="Discover Your Style" />
      <div className="no-scrollbar -mx-5 mt-14 flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible md:px-0">
        {categories.map((c, i) => (
          <Link
            key={c.slug}
            to="/shop/$category"
            params={{ category: c.slug }}
            className="group relative block w-[68%] shrink-0 snap-start overflow-hidden sm:w-[42%] md:w-auto"
          >
            <div className="aspect-[4/5] overflow-hidden">
              <img src={c.image} alt={`${c.name} by STEILZA`} width={832} height={1024} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
            </div>
            <div className="veil-bottom absolute inset-0" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-center">
              <p className="text-[10px] tracking-[0.3em] text-gold-light">0{i + 1}</p>
              <h3 className="mt-1 font-display text-2xl text-on-navy md:text-3xl">{c.name}</h3>
              <p className="eyebrow mt-3 inline-flex items-center gap-2 text-[10px] text-gold opacity-80 transition-opacity group-hover:opacity-100">
                Explore <ArrowRight className="size-3" />
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function NewArrivals() {
  const list = newArrivals().slice(0, 4);
  return (
    <section className="bg-card py-24 md:py-32">
      <div className="container-lux">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="New arrivals" title="New Expressions of Art" align="left" />
          <Button variant="link-gold" className="h-auto px-0 py-2" asChild>
            <Link to="/shop">View all new pieces</Link>
          </Button>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SignatureCollections() {
  return (
    <section className="bg-navy py-24 md:py-32">
      <div className="container-lux">
        <SectionHeading
          eyebrow="Signature collections"
          title="Six Stories, Poured by Hand"
          intro="Each collection begins with a single inspiration — a garden, a tide, a sky full of stars."
          tone="dark"
        />
        <div className="mt-16 grid grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-3 md:gap-4 lg:auto-rows-[280px]">
          {collections.map((c, i) => (
            <Link
              key={c.slug}
              to="/collections/$slug"
              params={{ slug: c.slug }}
              className={
                "group relative block overflow-hidden " +
                (i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : i === 5 ? "col-span-2 aspect-[2/1] md:col-span-1 md:aspect-auto" : "aspect-square md:aspect-auto")
              }
            >
              <img src={c.image} alt={c.name} width={1024} height={1024} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              <div className="veil-bottom absolute inset-0 opacity-90" />
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
                <h3 className={"font-display text-on-navy " + (i === 0 ? "text-3xl md:text-5xl" : "text-xl md:text-2xl")}>{c.name}</h3>
                <p className={"mt-2 max-w-sm text-sm text-on-navy-muted " + (i === 0 ? "block" : "hidden lg:block")}>{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Bestsellers() {
  const list = bestsellers();
  return (
    <section className="py-24 md:py-32">
      <div className="container-lux">
        <SectionHeading eyebrow="Bestsellers" title="The Pieces Everyone Loves" />
        <Carousel opts={{ align: "start", loop: false }} className="mt-14">
          <CarouselContent className="-ml-4 md:-ml-6">
            {list.map((p) => (
              <CarouselItem key={p.slug} className="basis-[72%] pl-4 sm:basis-1/2 md:pl-6 lg:basis-1/4">
                <ProductCard product={p} />
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-10 flex justify-center gap-3">
            <CarouselPrevious className="static translate-y-0 rounded-full border-primary text-primary" />
            <CarouselNext className="static translate-y-0 rounded-full border-primary text-primary" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}

function BrandStory() {
  return (
    <section className="bg-secondary">
      <div className="container-lux grid items-center gap-12 py-24 md:grid-cols-2 md:gap-20 md:py-32">
        <div className="relative">
          <div className="absolute -top-4 -left-4 hidden h-full w-full border border-gold md:block" />
          <img src={images.storyArtisan} alt="An artisan placing a pressed flower into a resin mould" width={1024} height={1280} loading="lazy" className="relative aspect-[4/5] w-full object-cover" />
        </div>
        <div>
          <p className="eyebrow text-gold">Our story</p>
          <h2 className="display-lg mt-5">More Than Jewellery. A Form of Art.</h2>
          <span className="gold-rule mt-8" />
          <p className="mt-8 text-lg leading-relaxed text-foreground/80">
            At STEILZA, every creation begins with imagination. We transform colours, textures and artistic inspiration into distinctive jewellery pieces. Each design celebrates individuality and brings a little piece of art into everyday life.
          </p>
          <Button variant="outline-dark" size="lg" className="mt-10" asChild>
            <Link to="/our-story">Discover Our Story</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

const pillars = [
  { icon: HandHeart, title: "Thoughtfully Handcrafted", body: "Each piece is poured, set and finished by hand in small batches." },
  { icon: Palette, title: "Artistic Designs", body: "Colour, botanicals and texture composed like a miniature painting." },
  { icon: Gem, title: "Unique Expressions", body: "Natural elements mean every piece carries its own character." },
  { icon: Sparkles, title: "Made for Your Moments", body: "From everyday elegance to the occasions you'll always remember." },
];

function WhySteilza() {
  return (
    <section className="container-lux py-24 md:py-32">
      <SectionHeading eyebrow="Why STEILZA" title="Art, Made to Be Worn" />
      <div className="mt-16 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map(({ icon: Icon, title, body }) => (
          <div key={title} className="bg-background px-8 py-12 text-center">
            <Icon className="mx-auto size-8 text-gold" strokeWidth={1} />
            <h3 className="mt-6 font-display text-2xl">{title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const occasions = [
  { icon: Cake, title: "Birthday", note: "Joyful florals", slug: "floral-essence", image: imageOf("pink-blossom-earrings") },
  { icon: Gift, title: "Anniversary", note: "Golden keepsakes", slug: "golden-aura", image: imageOf("golden-aura-necklace") },
  { icon: PartyPopper, title: "Festive", note: "Midnight shimmer", slug: "midnight-elegance", image: imageOf("midnight-floral-necklace") },
  { icon: Sparkles, title: "Special Occasions", note: "Celestial statements", slug: "celestial-art", image: imageOf("aurora-resin-pendant") },
];

function Gifting() {
  return (
    <section className="bg-card py-24 md:py-32">
      <div className="container-lux">
        <SectionHeading eyebrow="Gifting" title="Gift Something Different." intro="A handcrafted piece of art says more than any ordinary gift." />
        <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {occasions.map(({ icon: Icon, title, note, slug, image }) => (
            <Link key={title} to="/collections/$slug" params={{ slug }} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden">
                <img src={image} alt={`${title} gift idea`} width={600} height={800} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                <span className="absolute top-4 left-4 grid size-10 place-items-center rounded-full bg-background/90 text-gold">
                  <Icon className="size-4" strokeWidth={1.5} />
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl group-hover:text-gold">{title}</h3>
              <p className="eyebrow mt-1 text-[10px] text-muted-foreground">{note}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="bg-navy py-24 text-on-navy md:py-32">
      <div className="container-lux">
        <SectionHeading eyebrow="Kind words" title="Loved by Our Community" tone="dark" />
        <p className="mt-4 text-center text-xs text-on-navy-muted">Demo reviews for preview only — verified customer reviews appear here once the store is live.</p>
        <Carousel opts={{ align: "start", loop: true }} className="mx-auto mt-14 max-w-5xl">
          <CarouselContent className="-ml-6">
            {demoTestimonials.map((t) => (
              <CarouselItem key={t.name} className="pl-6 md:basis-1/2">
                <figure className="flex h-full flex-col border border-navy-line p-8 md:p-10">
                  <Quote className="size-6 text-gold" strokeWidth={1} />
                  <blockquote className="mt-6 flex-1 font-display text-2xl leading-snug italic">“{t.quote}”</blockquote>
                  <figcaption className="eyebrow mt-8 text-gold-light">
                    {t.name} <span className="text-on-navy-muted">· {t.place}</span>
                  </figcaption>
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-10 flex justify-center gap-3">
            <CarouselPrevious className="static translate-y-0 rounded-full border-gold bg-transparent text-gold hover:bg-gold hover:text-navy" />
            <CarouselNext className="static translate-y-0 rounded-full border-gold bg-transparent text-gold hover:bg-gold hover:text-navy" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}

function InstagramGallery() {
  const shots = products.slice(0, 6);
  return (
    <section className="py-24 md:py-32">
      <div className="container-lux">
        <SectionHeading eyebrow="@steilza" title="The World of STEILZA" />
        <div className="mt-14 grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
          {shots.map((p) => (
            <a key={p.slug} href={siteSettings.social.instagram} target="_blank" rel="noreferrer" className="group relative block aspect-square overflow-hidden" aria-label={`${p.name} on Instagram`}>
              <img src={p.images[0]} alt="" width={400} height={400} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 grid place-items-center bg-primary/0 text-on-navy opacity-0 transition-all duration-300 group-hover:bg-primary/40 group-hover:opacity-100">
                <Instagram className="size-6" strokeWidth={1.5} />
              </span>
            </a>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button variant="link-gold" className="h-auto px-0 py-2" asChild>
            <a href={siteSettings.social.instagram} target="_blank" rel="noreferrer">Follow us on Instagram</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

function NewsletterBand() {
  return (
    <section className="bg-secondary py-20 md:py-28">
      <div className="container-lux max-w-2xl text-center">
        <p className="eyebrow text-gold">Newsletter</p>
        <h2 className="display-lg mt-4">Stay Inspired.</h2>
        <p className="mt-4 text-muted-foreground">Be the first to see new collections, studio stories and gifting edits.</p>
        <div className="mx-auto mt-10 max-w-md">
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
