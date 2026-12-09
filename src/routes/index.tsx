import { contentText, orderedHomeSections } from "@/lib/site-content";
import { useCatalog } from "@/lib/catalog-context";
import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import { ArrowRight, Cake, Gem, Gift, HandHeart, Instagram, Palette, PartyPopper, Quote, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { ProductCard } from "@/components/site/ProductCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import { NewsletterForm } from "@/components/site/Newsletter";
import { Magnetic } from "@/components/motion/Magnetic";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal, RevealImage } from "@/components/motion/Reveal";
import { Tilt, TiltSheen } from "@/components/motion/Tilt";
import { SceneBoundary } from "@/components/three/SceneBoundary";
import { useCan3D } from "@/components/three/useCan3D";
import { cn } from "@/lib/utils";
import { demoTestimonials, getProduct, images } from "@/lib/catalog";

const imageOf = (slug: string) => getProduct(slug)?.images[0] ?? images.heroModel;

// Loaded only on desktop with WebGL, so phones never download the 3D engine.
const HeroScene = lazy(() => import("@/components/three/HeroScene"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "STEILZA — Handcrafted Resin Art Jewellery | Artistry Beyond Ordinary" },
      { name: "description", content: "Discover handcrafted resin jewellery where colours, creativity and craftsmanship become wearable art. Earrings, pendants, necklaces, rings and bracelets." },
      { property: "og:title", content: "STEILZA — Artistry Beyond Ordinary" },
      { property: "og:description", content: "Handcrafted resin art jewellery from India. Artistry you can wear." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { content } = useCatalog();
  const sections = { 'home-hero':Hero,'home-categories':ShopByCategory,'home-arrivals':NewArrivals,'home-collections':SignatureCollections,'home-bestsellers':Bestsellers,'home-story':BrandStory,'home-values':WhySteilza,'home-gifting':Gifting,'home-testimonials':Testimonials,'home-instagram':InstagramGallery,'home-newsletter':NewsletterBand };
  return <>{orderedHomeSections(content).map(key=>{ const Section = sections[key]; return <Section key={key} />; })}</>;
}

function Hero() {
  const { content } = useCatalog();
  const hero = content["home-hero"];
  const can3D = useCan3D();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const show3D = can3D && !failed && content["branding"]?.["enable3D"] !== false;
  const live = show3D && ready;

  return (
    <section className="curve-bottom relative isolate overflow-hidden bg-navy">
      <div className="hero-atmosphere absolute inset-0 -z-20" />
      <img
        src={String(hero?.["image"] || images.heroModel)}
        alt="Model wearing STEILZA pressed-flower resin earrings and pendant"
        width={1920}
        height={896}
        fetchPriority="high"
        className={cn("animate-slow-zoom absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center] transition-opacity duration-1000", live && "opacity-0")}
      />
      {show3D && (
        <div className={cn("absolute inset-0 -z-10 opacity-0 transition-opacity duration-[1400ms]", live && "opacity-100")} data-scene-ready={ready ? "" : undefined}>
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <HeroScene onReady={() => setReady(true)} />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      <div className="veil-left pointer-events-none absolute inset-0 -z-10" />
      <div className="container-lux flex min-h-[min(78vh,720px)] items-center py-24 md:min-h-[clamp(620px,calc(100svh-6.5rem),880px)]">
        <div className="max-w-xl">
          <p className="eyebrow animate-fade-up text-gold">{contentText(content,"home-hero","eyebrow","Handcrafted resin art jewellery")}</p>
          <h1 className="display-xl animate-fade-up mt-6 text-on-navy [animation-delay:120ms]">
            {hero?.["heading"] ? String(hero["heading"]) : <>Artistry <em className="font-normal text-gold-light">Beyond</em> Ordinary.</>}
          </h1>
          <p className="animate-fade-up mt-6 max-w-md text-base leading-relaxed text-on-navy-muted [animation-delay:240ms] md:text-lg">
            {String(hero?.["description"] || "Discover a world where handcrafted resin jewellery becomes wearable art.")}
          </p>
          <div className="animate-fade-up mt-10 flex flex-wrap gap-4 [animation-delay:360ms]">
            <Magnetic>
              <Button variant="gold" size="xl" asChild>
                <Link to="/shop">{String(hero?.["ctaText"] || "Shop Collection")}</Link>
              </Button>
            </Magnetic>
            <Magnetic>
              <Button variant="outline-light" size="xl" asChild>
                <Link to="/our-story">{contentText(content,"home-hero","secondaryCtaText","Explore STEILZA")}</Link>
              </Button>
            </Magnetic>
          </div>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
        <span className="eyebrow text-[9px] text-on-navy-muted">Scroll</span>
        <span className="h-10 w-px bg-gradient-to-b from-gold to-transparent" />
      </div>
    </section>
  );
}

function ShopByCategory() {
  const { categories } = useCatalog();
  return (
    <section className="container-lux py-24 md:py-32">
      <Reveal>
        <SectionHeading contentKey="home-categories" eyebrow="Shop by category" title="Discover Your Style" />
      </Reveal>
      <div className="no-scrollbar -mx-5 mt-14 flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-5 md:gap-5 md:overflow-visible md:px-0 lg:gap-7">
        {categories.map((c, i) => (
          <Link
            key={c.slug}
            to="/shop/$category"
            params={{ category: c.slug }}
            className="group relative block w-[68%] shrink-0 snap-start pt-3 pb-10 outline-none sm:w-[42%] md:w-auto"
          >
            <Reveal delay={i * 0.08}>
              <div className="relative">
                {/* Soft pool of shadow beneath the arch for a grounded, dimensional feel */}
                <span
                  aria-hidden
                  className="arch-floor pointer-events-none absolute inset-x-[12%] -bottom-5 h-8 rounded-full transition-all duration-700 group-hover:inset-x-[18%] group-hover:opacity-60"
                />
                <Tilt max={6} surfaceClassName="arch shadow-arch outline-offset-4 outline-gold group-focus-visible:outline-2">
                  <div className="arch relative isolate overflow-hidden bg-navy">
                    <div className="aspect-[4/5] overflow-hidden">
                      <img
                        src={c.image}
                        alt={`${c.name} by STEILZA`}
                        width={832}
                        height={1024}
                        loading="lazy"
                        className="arch-zoom h-full w-full object-cover"
                      />
                    </div>
                    <div className="veil-bottom absolute inset-0" />
                    <TiltSheen />
                    {/* Inner champagne hairline that traces the arch like a jewellery bezel */}
                    <span
                      aria-hidden
                      className="arch arch-bezel pointer-events-none absolute inset-2 transition-colors duration-500 md:inset-2.5"
                    />
                    <div className="absolute inset-x-0 bottom-0 px-4 pt-5 pb-7 text-center transition-transform duration-500 group-hover:-translate-y-1.5">
                      <p className="text-[10px] tracking-[0.3em] text-gold-light">0{i + 1}</p>
                      <h3 className="mt-1 font-display text-2xl text-on-navy md:text-[1.7rem] lg:text-3xl">{c.name}</h3>
                      <span aria-hidden className="mx-auto mt-3 block h-px w-6 bg-gold/70 transition-all duration-500 group-hover:w-12" />
                      <p className="eyebrow mt-3 inline-flex items-center gap-2 text-[10px] text-gold opacity-80 transition-opacity group-hover:opacity-100">
                        Explore <ArrowRight className="size-3 transition-transform duration-500 group-hover:translate-x-1" />
                      </p>
                    </div>
                  </div>
                </Tilt>
              </div>
            </Reveal>
          </Link>
        ))}
      </div>
    </section>
  );
}

function NewArrivals() {
  const { newArrivals, content } = useCatalog();
  const list = newArrivals().slice(0, 4);
  return (
    <section className="bg-card py-24 md:py-32">
      <div className="container-lux">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading contentKey="home-arrivals" eyebrow="New arrivals" title="New Expressions of Art" align="left" />
          </Reveal>
          <Button variant="link-gold" className="h-auto px-0 py-2" asChild>
            <Link to="/shop">{contentText(content,"home-arrivals","ctaText","View all new pieces")}</Link>
          </Button>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
          {list.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function SignatureCollections() {
  const { collections } = useCatalog();
  return (
    <section className="curve-bottom bg-navy py-24 md:py-32">
      <div className="container-lux">
        <Reveal>
          <SectionHeading
            contentKey="home-collections" eyebrow="Signature collections"
            title="Six Stories, Poured by Hand"
            intro="Each collection begins with a single inspiration — a garden, a tide, a sky full of stars."
            tone="dark"
          />
        </Reveal>
        <div className="mt-16 grid grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-3 md:gap-4 lg:auto-rows-[280px]">
          {collections.map((c, i) => (
            <Link
              key={c.slug}
              to="/collections/$slug"
              params={{ slug: c.slug }}
              className={
                "group relative isolate block overflow-hidden rounded-xl " +
                (i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : i === 5 ? "col-span-2 aspect-[2/1] md:col-span-1 md:aspect-auto" : "aspect-square md:aspect-auto")
              }
            >
              <RevealImage className="absolute inset-0" delay={(i % 3) * 0.1}>
                <Parallax offset={i === 0 ? 36 : 24} className="absolute inset-x-0 -top-[10%] h-[120%]">
                  <img src={c.image} alt={c.name} width={1024} height={1024} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                </Parallax>
              </RevealImage>
              <div className="veil-bottom absolute inset-0 opacity-90" />
              <span aria-hidden className="pointer-events-none absolute inset-3 rounded-[1.1rem] border border-gold/0 transition-colors duration-700 group-hover:border-gold/50" />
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
  const { bestsellers } = useCatalog();
  const list = bestsellers();
  return (
    <section className="py-24 md:py-32">
      <div className="container-lux">
        <Reveal>
          <SectionHeading contentKey="home-bestsellers" eyebrow="Bestsellers" title="The Pieces Everyone Loves" />
        </Reveal>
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
  const { content } = useCatalog();
  return (
    <section className="curve-top curve-bottom overflow-hidden bg-secondary">
      <div className="container-lux grid items-center gap-16 py-24 md:grid-cols-2 md:gap-20 md:py-32">
        <div className="relative mr-6 mb-10 md:mr-10">
          <Parallax offset={-18} className="absolute -top-5 -left-5 hidden h-full w-full md:block">
            <div className="organic h-full w-full border border-gold" />
          </Parallax>
          <RevealImage className="organic relative isolate aspect-[4/5] overflow-hidden">
            <Parallax offset={30} className="absolute inset-x-0 -top-[8%] h-[116%]">
              <img src={contentText(content,"home-story","image",images.storyArtisan)} alt="An artisan placing a pressed flower into a resin mould" width={1024} height={1280} loading="lazy" className="h-full w-full object-cover" />
            </Parallax>
          </RevealImage>
          <Parallax offset={60} className="absolute -right-6 -bottom-10 w-[42%] md:-right-10">
            <Reveal delay={0.3} y={40}>
              <div className="shadow-float aspect-square overflow-hidden rounded-lg border-4 border-background bg-card">
                <img src={imageOf("ocean-whisper-pendant")} alt="Ocean Whisper resin pendant" width={600} height={600} loading="lazy" className="h-full w-full object-cover" />
              </div>
            </Reveal>
          </Parallax>
          <Parallax offset={90} className="absolute top-8 -left-4 hidden w-[24%] lg:block">
            <Reveal delay={0.45} y={40}>
              <div className="shadow-float aspect-[3/4] overflow-hidden rounded-lg border-4 border-background bg-card">
                <img src={imageOf("pink-blossom-earrings")} alt="Pink Blossom resin earrings" width={400} height={530} loading="lazy" className="h-full w-full object-cover" />
              </div>
            </Reveal>
          </Parallax>
        </div>
        <div>
          <Reveal>
            <p className="eyebrow text-gold">{contentText(content,"home-story","eyebrow","Our story")}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="display-lg mt-5">{contentText(content,"home-story","heading","More Than Jewellery. A Form of Art.")}</h2>
          </Reveal>
          <Reveal delay={0.2}>
            <span className="gold-rule mt-8" />
            <p className="mt-8 text-lg leading-relaxed text-foreground/80">
              {contentText(content,"home-story","description",'At STEILZA, every creation begins with imagination. We transform colours, textures and artistic inspiration into distinctive jewellery pieces. Each design celebrates individuality and brings a little piece of art into everyday life.')}
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <Magnetic className="mt-10 inline-block">
              <Button variant="outline-dark" size="lg" asChild>
                <Link to="/our-story">{contentText(content,"home-story","ctaText","Discover Our Story")}</Link>
              </Button>
            </Magnetic>
          </Reveal>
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
  const { content } = useCatalog();
  return (
    <section className="container-lux py-24 md:py-32">
      <Reveal>
        <SectionHeading contentKey="home-values" eyebrow="Why STEILZA" title="Art, Made to Be Worn" />
      </Reveal>
      <div className="mt-16 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map(({ icon: Icon, title, body }, i) => (
          <Reveal key={title} delay={i * 0.08} className="bg-background px-8 py-12 text-center">
            <Icon className="mx-auto size-8 text-gold" strokeWidth={1} />
            <h3 className="mt-6 font-display text-2xl">{contentText(content,"home-values",`title${i}`,title)}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{contentText(content,"home-values",`body${i}`,body)}</p>
          </Reveal>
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
  const { content } = useCatalog();
  return (
    <section className="bg-card py-24 md:py-32">
      <div className="container-lux">
        <Reveal>
          <SectionHeading contentKey="home-gifting" eyebrow="Gifting" title="Gift Something Different." intro="A handcrafted piece of art says more than any ordinary gift." />
        </Reveal>
        <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {occasions.map(({ icon: Icon, title, note, slug, image }, i) => (
            <Reveal key={title} delay={i * 0.08}>
            <Link to="/collections/$slug" params={{ slug:contentText(content,"home-gifting",`collection${i}`,slug) }} className="group block">
              <div className="relative isolate aspect-[3/4] overflow-hidden rounded-xl">
                <img src={contentText(content,"home-gifting",`image${i}`,image)} alt={`${title} gift idea`} width={600} height={800} loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                <span className="absolute top-4 left-4 grid size-10 place-items-center rounded-full bg-background/90 text-gold">
                  <Icon className="size-4" strokeWidth={1.5} />
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl group-hover:text-gold">{contentText(content,"home-gifting",`title${i}`,title)}</h3>
              <p className="eyebrow mt-1 text-[10px] text-muted-foreground">{contentText(content,"home-gifting",`note${i}`,note)}</p>
            </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section className="curve-bottom bg-navy py-24 text-on-navy md:py-32">
      <div className="container-lux">
        <SectionHeading contentKey="home-testimonials" eyebrow="Kind words" title="Loved by Our Community" tone="dark" />
        <p className="mt-4 text-center text-xs text-on-navy-muted">Demo reviews for preview only — verified customer reviews appear here once the store is live.</p>
        <Carousel opts={{ align: "start", loop: true }} className="mx-auto mt-14 max-w-5xl">
          <CarouselContent className="-ml-6">
            {demoTestimonials.map((t) => (
              <CarouselItem key={t.name} className="pl-6 md:basis-1/2">
                <figure className="flex h-full flex-col rounded-xl border border-navy-line bg-navy-deep/30 p-8 md:p-10">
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
  const { products, siteSettings, content } = useCatalog();
  const shots = products.slice(0, 6);
  return (
    <section className="py-24 md:py-32">
      <div className="container-lux">
        <SectionHeading contentKey="home-instagram" eyebrow="@steilza" title="The World of STEILZA" />
        <div className="mt-14 grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
          {shots.map((p) => (
            <a key={p.slug} href={siteSettings.social.instagram} target="_blank" rel="noreferrer" className="group relative isolate block aspect-square overflow-hidden rounded-md" aria-label={`${p.name} on Instagram`}>
              <img src={p.images[0]} alt="" width={400} height={400} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 grid place-items-center bg-primary/0 text-on-navy opacity-0 transition-all duration-300 group-hover:bg-primary/40 group-hover:opacity-100">
                <Instagram className="size-6" strokeWidth={1.5} />
              </span>
            </a>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button variant="link-gold" className="h-auto px-0 py-2" asChild>
            <a href={siteSettings.social.instagram} target="_blank" rel="noreferrer">{contentText(content,"home-instagram","ctaText","Follow us on Instagram")}</a>
          </Button>
        </div>
      </div>
    </section>
  );
}

function NewsletterBand() {
  const { content } = useCatalog();
  return (
    <section className="curve-top bg-secondary py-20 md:py-28">
      <div className="container-lux max-w-2xl text-center">
        <p className="eyebrow text-gold">{contentText(content,"home-newsletter","eyebrow","Newsletter")}</p>
        <h2 className="display-lg mt-4">{contentText(content,"home-newsletter","heading","Stay Inspired.")}</h2>
        <p className="mt-4 text-muted-foreground">{contentText(content,"home-newsletter","description","Be the first to see new collections, studio stories and gifting edits.")}</p>
        <div className="mx-auto mt-10 max-w-md">
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
