import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Package, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/PageHero";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account | STEILZA" },
      { name: "description", content: "Sign in to your STEILZA account to view orders, addresses and your wishlist." },
      { property: "og:title", content: "My Account | STEILZA" },
      { property: "og:description", content: "Your STEILZA account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Account,
});

function Account() {
  return (
    <>
      <PageHero title="My Account" crumbs={[{ label: "Account" }]} />
      <section className="container-lux max-w-3xl py-20 text-center">
        <User className="mx-auto size-10 text-gold" strokeWidth={1} />
        <h2 className="mt-6 font-display text-4xl">Customer accounts are coming soon</h2>
        <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
          Soon you'll be able to sign in to track orders, save delivery addresses and keep your wishlist across devices. Guest checkout will also be available.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <Link to="/wishlist" className="flex items-center gap-4 rounded-lg border border-border bg-card p-6 text-left shadow-card transition-colors hover:border-gold">
            <Heart className="size-5 text-gold" strokeWidth={1.5} />
            <span><span className="block font-display text-xl">Wishlist</span><span className="text-sm text-muted-foreground">Saved on this device</span></span>
          </Link>
          <Link to="/help/$page" params={{ page: "order-tracking" }} className="flex items-center gap-4 rounded-lg border border-border bg-card p-6 text-left shadow-card transition-colors hover:border-gold">
            <Package className="size-5 text-gold" strokeWidth={1.5} />
            <span><span className="block font-display text-xl">Order tracking</span><span className="text-sm text-muted-foreground">How tracking will work</span></span>
          </Link>
        </div>
        <Button variant="navy" size="lg" className="mt-12" asChild>
          <Link to="/shop">Continue shopping</Link>
        </Button>
      </section>
    </>
  );
}
