import { useCatalog } from "@/lib/catalog-context";
import { contentText } from "@/lib/site-content";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHero } from "@/components/site/PageHero";
import { helpPages, type HelpSlug } from "@/components/site/nav";

const faqs = [
  { q: "What is resin art jewellery?", a: "Each piece is made by setting colours, pressed botanicals or gold-leaf flakes in clear resin, then shaping and finishing it by hand." },
  { q: "Will my piece look exactly like the photo?", a: "Because every piece is handcrafted with natural elements, small variations in colour and placement are part of its character." },
  { q: "How do I care for my jewellery?", a: "Keep it away from water, perfume and direct sunlight, and store it in its pouch. Wipe with a soft dry cloth." },
  { q: "Do you offer gift wrapping?", a: "Every order arrives in STEILZA packaging that's ready to gift." },
];

const body: Record<Exclude<HelpSlug, "faqs">, string[]> = {
  "shipping-policy": ["We ship across India. Delivery charges and estimated timelines will be displayed at checkout before you pay.", "You'll receive tracking details by email once your order is dispatched."],
  "return-policy": ["If you're not happy with your piece, you'll be able to request a return within the return window shown here once the store launches.", "Items must be unused and in their original packaging."],
  "refund-policy": ["Approved refunds are issued to the original payment method. Processing times depend on your bank or payment provider."],
  "privacy-policy": ["We collect only the information needed to process your orders and improve your experience, and never sell your personal data."],
  terms: ["By using this website you agree to our terms of sale and use. Full terms will be published before the store launches."],
  "order-tracking": ["Once checkout is live, you'll be able to track every order from your account or with the tracking link in your dispatch email."],
};

export const Route = createFileRoute("/help/$page")({
  loader: ({ params }) => {
    if (!(params.page in helpPages)) throw notFound();
    return { slug: params.page as HelpSlug };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${helpPages[loaderData.slug]} | STEILZA` : "Customer Care | STEILZA";
    return {
      meta: [
        { title },
        { name: "description", content: `STEILZA customer care — ${loaderData ? helpPages[loaderData.slug] : "help"}.` },
        { property: "og:title", content: title },
        { property: "og:description", content: "STEILZA customer care." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: HelpPage,
});

function HelpPage() {
  const { slug } = Route.useLoaderData();
  const { content } = useCatalog();
  const customBody = contentText(content,"help-"+slug,"body","");
  const questions = Array.from({length:8},(_,i)=>({q:contentText(content,"help-faqs",`question${i}`,faqs[i]?.q ?? ""),a:contentText(content,"help-faqs",`answer${i}`,faqs[i]?.a ?? "")})).filter(item=>item.q && item.a);
  return (
    <>
      <PageHero eyebrow="Customer care" title={contentText(content,"help-"+slug,"heading",helpPages[slug])} crumbs={[{ label: "Customer care" }, { label: helpPages[slug] }]} />
      <section className="container-lux max-w-3xl py-16 md:py-24">
        {slug === "faqs" ? (
          <Accordion type="single" collapsible>
            {questions.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left font-display text-xl font-normal">{f.q}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-foreground/80">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="space-y-5 text-lg leading-relaxed text-foreground/80">
            <p className="eyebrow border-l-2 border-gold pl-4 text-[10px] text-muted-foreground">Draft — final policy to be confirmed by STEILZA before launch</p>
            {(customBody ? customBody.split(/\n\s*\n/).filter(Boolean) : body[slug]).map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
