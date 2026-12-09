import { contentText } from "@/lib/site-content";
import { useCatalog } from "@/lib/catalog-context";
import { createFileRoute } from "@tanstack/react-router";
import { Instagram, Mail } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";


export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact STEILZA" },
      { name: "description", content: "Questions about an order, a gift or a custom piece? Get in touch with the STEILZA studio." },
      { property: "og:title", content: "Contact | STEILZA" },
      { property: "og:description", content: "Get in touch with the STEILZA studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Contact,
});

function Contact() {
  const { siteSettings, content } = useCatalog();
  return (
    <>
      <PageHero eyebrow="We'd love to hear from you" title={contentText(content,"contact-page","heading","Contact")} intro={contentText(content,"contact-page","description","")} crumbs={[{ label: "Contact" }]} />
      <section className="container-lux grid gap-6 py-20 md:grid-cols-2">
        <a href={`mailto:${siteSettings.contactEmail}`} className="group rounded-xl border border-border bg-card p-10 shadow-card transition-colors hover:border-gold">
          <Mail className="size-6 text-gold" strokeWidth={1.25} />
          <p className="eyebrow mt-6 text-muted-foreground">Email</p>
          <p className="mt-2 font-display text-3xl group-hover:text-gold">{siteSettings.contactEmail}</p>
          <p className="mt-3 text-sm text-muted-foreground">For orders, gifting and custom requests.</p>
        </a>
        <a href={siteSettings.social.instagram} target="_blank" rel="noreferrer" className="group rounded-xl border border-border bg-card p-10 shadow-card transition-colors hover:border-gold">
          <Instagram className="size-6 text-gold" strokeWidth={1.25} />
          <p className="eyebrow mt-6 text-muted-foreground">Instagram</p>
          <p className="mt-2 font-display text-3xl group-hover:text-gold">@steilza</p>
          <p className="mt-3 text-sm text-muted-foreground">See new pieces from the studio first.</p>
        </a>
      </section>
    </>
  );
}
