import { useCatalog } from "@/lib/catalog-context";
import { contentText } from "@/lib/site-content";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { FullLogo } from "@/components/site/Logo";
import { Magnetic } from "@/components/motion/Magnetic";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal, RevealImage } from "@/components/motion/Reveal";
import { Tilt, TiltSheen } from "@/components/motion/Tilt";
import { SceneBoundary } from "@/components/three/SceneBoundary";
import { useCan3D } from "@/components/three/useCan3D";
import { cn } from "@/lib/utils";
import { getProduct, images } from "@/lib/catalog";

// Loaded only on desktop with WebGL, so phones never download the 3D engine.
const StoryScene = lazy(() => import("@/components/three/StoryScene"));

const imageOf = (slug: string) => getProduct(slug)?.images[0] ?? images.storyArtisan;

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

const ease = [0.22, 1, 0.36, 1] as const;

function OurStory() {
  return (
    <>
      <StoryHero />
      <Intro />
      <Process />
      <Closing />
    </>
  );
}

function StoryHero() {
  const { content } = useCatalog();
  const can3D = useCan3D();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const show3D = can3D && !failed && content["branding"]?.["enable3D"] !== false;
  const live = show3D && ready;

  return (
    <section className="curve-bottom relative isolate overflow-hidden bg-navy">
      <div className="hero-atmosphere absolute inset-0 -z-20" />
      <Parallax offset={50} className={cn("absolute inset-x-0 -top-[12%] -z-10 h-[124%] transition-opacity duration-1000", live && "opacity-0")}>
        <img
          src={contentText(content,"story-hero","image",images.storyArtisan)}
          alt=""
          aria-hidden
          width={1600}
          height={900}
          fetchPriority="high"
          className="animate-slow-zoom h-full w-full object-cover opacity-50"
        />
      </Parallax>
      {show3D && (
        <div className={cn("absolute inset-0 -z-10 opacity-0 transition-opacity duration-[1400ms]", live && "opacity-100")} data-scene-ready={ready ? "" : undefined}>
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <StoryScene onReady={() => setReady(true)} />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      <div className="veil-left pointer-events-none absolute inset-0 -z-10" />
      <div className="veil-bottom pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 md:hidden" />

      <div className="container-lux flex min-h-[min(72vh,620px)] flex-col justify-center py-20 md:min-h-[clamp(560px,calc(100svh-6.5rem),820px)] md:py-24">
        <nav aria-label="Breadcrumb" className="animate-fade-up flex items-center gap-2 text-xs text-on-navy-muted">
          <Link to="/" className="hover:text-gold">
            Home
          </Link>
          <span className="flex items-center gap-2">
            <ChevronRight className="size-3" /> <span>Our Story</span>
          </span>
        </nav>
        <p className="eyebrow animate-fade-up mt-10 text-gold [animation-delay:100ms]">Our story</p>
        <h1 className="display-xl animate-fade-up mt-5 max-w-2xl text-on-navy [animation-delay:200ms]">
          {content["story-hero"]?.["heading"] ? String(content["story-hero"]["heading"]) : <>More Than Jewellery. A Form of <em className="font-normal text-gold-light">Art.</em></>}
        </h1>
        {typeof content["story-hero"]?.["description"] === 'string' && <p className="mt-6 max-w-xl text-on-navy-muted">{String(content["story-hero"]?.["description"])}</p>}
        <span className="gold-rule animate-fade-up mt-10 [animation-delay:320ms]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
        <span className="eyebrow text-[9px] text-on-navy-muted">Scroll</span>
        <span className="h-10 w-px bg-gradient-to-b from-gold to-transparent" />
      </div>
    </section>
  );
}

function Intro() {
  const { content } = useCatalog();
  return (
    <section className="overflow-hidden">
      <div className="container-lux grid items-center gap-14 py-24 md:grid-cols-2 md:py-32">
        <div>
          <Reveal>
            <p className="eyebrow text-gold">Artistry you can wear</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 font-display text-3xl leading-snug text-primary md:text-4xl">{contentText(content,"story-intro","heading","At STEILZA, every creation begins with imagination.")}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 text-lg leading-relaxed text-foreground/80">
              {contentText(content,"story-intro","description","We transform colours, textures and artistic inspiration into distinctive jewellery pieces. Each design celebrates individuality and brings a little piece of art into everyday life.")}
            </p>
          </Reveal>
        </div>
        <div className="relative mr-4 mb-6 md:mr-6">
          <Parallax offset={-16} className="pointer-events-none absolute -top-5 -left-5 hidden h-[calc(100%-1.5rem)] w-[calc(50%-0.25rem)] md:block">
            <div className="arch-soft h-full w-full border border-gold/70" />
          </Parallax>
          <div className="relative grid grid-cols-2 gap-4">
            <Parallax offset={18}>
              <Tilt surfaceClassName="arch-soft">
                <RevealImage className="arch-soft relative isolate aspect-[3/4] overflow-hidden bg-card shadow-lift">
                  <img src={contentText(content,"story-intro","image0",imageOf("botanical-bloom-earrings"))} alt="Botanical Bloom Earrings" width={600} height={800} loading="lazy" className="tilt-parallax h-full w-full object-cover" />
                  <TiltSheen />
                </RevealImage>
              </Tilt>
            </Parallax>
            <Parallax offset={56} className="mt-12">
              <Tilt surfaceClassName="arch-soft">
                <RevealImage delay={0.15} className="arch-soft relative isolate aspect-[3/4] overflow-hidden bg-card shadow-lift">
                  <img src={contentText(content,"story-intro","image1",imageOf("ocean-whisper-pendant"))} alt="Ocean Whisper Pendant" width={600} height={800} loading="lazy" className="tilt-parallax h-full w-full object-cover" />
                  <TiltSheen />
                </RevealImage>
              </Tilt>
            </Parallax>
          </div>
        </div>
      </div>
    </section>
  );
}

function Process() {
  const { content } = useCatalog();
  return (
    <section className="curve-top curve-bottom relative isolate overflow-hidden bg-navy py-24 md:py-32">
      <div className="hero-atmosphere pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div className="container-lux">
        <Reveal>
          <p className="eyebrow text-center text-gold">How a piece is made</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="display-lg mt-4 text-center text-on-navy">{contentText(content,"story-process","heading","From Imagination to Heirloom")}</h2>
        </Reveal>
        {typeof content["story-process"]?.["description"] === 'string' && <p className="mx-auto mt-6 max-w-2xl text-center text-on-navy-muted">{String(content["story-process"]?.["description"])}</p>}
        <div className="mt-16 grid gap-px overflow-hidden rounded-xl border border-navy-line bg-navy-line sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.n} className="group relative overflow-hidden bg-navy p-10 transition-colors duration-700 hover:bg-navy-deep">
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-0 h-px origin-left bg-gold/50 transition-colors duration-500 group-hover:bg-gold"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 1.2, ease, delay: 0.2 + i * 0.15 }}
              />
              <Reveal delay={i * 0.12} y={36}>
                <p className="font-display text-5xl text-gold transition-transform duration-700 ease-out group-hover:-translate-y-1 group-hover:text-gold-light">{s.n}</p>
                <h3 className="mt-6 font-display text-2xl text-on-navy">{contentText(content,"story-process",`title${i}`,s.title)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-on-navy-muted">{contentText(content,"story-process",`body${i}`,s.body)}</p>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  const { content } = useCatalog();
  return (
    <section className="relative overflow-hidden">
      <Parallax offset={70} className="pointer-events-none absolute top-20 left-[6%] hidden w-40 lg:block xl:w-48">
        <Reveal delay={0.2} y={40}>
          <div className="shadow-float aspect-[3/4] -rotate-6 overflow-hidden rounded-lg border-4 border-card bg-card">
            <img src={imageOf("pink-blossom-earrings")} alt="" aria-hidden width={400} height={530} loading="lazy" className="h-full w-full object-cover" />
          </div>
        </Reveal>
      </Parallax>
      <Parallax offset={-50} className="pointer-events-none absolute right-[6%] bottom-24 hidden w-44 lg:block xl:w-52">
        <Reveal delay={0.35} y={40}>
          <div className="shadow-float aspect-square rotate-6 overflow-hidden rounded-lg border-4 border-card bg-card">
            <img src={imageOf("golden-aura-necklace")} alt="" aria-hidden width={400} height={400} loading="lazy" className="h-full w-full object-cover" />
          </div>
        </Reveal>
      </Parallax>

      <div className="container-lux relative flex flex-col items-center py-24 text-center md:py-32">
        <Reveal>
          <Tilt max={9} surfaceClassName="rounded-xl">
            <div className="relative isolate overflow-hidden rounded-xl bg-navy p-10">
              <FullLogo className="w-48" />
              <TiltSheen />
            </div>
          </Tilt>
        </Reveal>
        <Reveal delay={0.15}>
          <h2 className="display-lg mt-12 max-w-2xl">{contentText(content,"story-closing","heading","Find the piece that tells your story.")}</h2>
        </Reveal>
        {typeof content["story-closing"]?.["description"] === 'string' && <p className="mt-6 max-w-xl text-muted-foreground">{String(content["story-closing"]?.["description"])}</p>}
        <Reveal delay={0.25}>
          <Magnetic className="mt-10 inline-block">
            <Button variant="navy" size="xl" asChild>
              <Link to="/shop">{contentText(content,"story-closing","ctaText","Shop the collection")}</Link>
            </Button>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  );
}
