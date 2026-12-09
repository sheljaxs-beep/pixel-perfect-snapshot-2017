import { contentText } from "@/lib/site-content";
import { useCatalog } from "@/lib/catalog-context";
import { Link } from "@tanstack/react-router";
import { Facebook, Instagram } from "lucide-react";

import { FullLogo } from "./Logo";
import { NewsletterForm } from "./Newsletter";
import { helpPages, type HelpSlug } from "./nav";

const linkCls = "text-sm text-on-navy-muted transition-colors hover:text-gold";

export function Footer() {
  const { categories, siteSettings, managed, content } = useCatalog();
  return (
    <footer className="bg-navy text-on-navy">
      <div className="container-lux grid gap-14 py-20 lg:grid-cols-[1.2fr_2fr]">
        <div className="min-w-0 max-w-sm">
          <FullLogo className="w-44" />
          <p className="eyebrow mt-8 text-gold">{contentText(content,"footer","tagline","Artistry you can wear.")}</p>
          <div className="mt-8 rounded-xl border border-navy-line bg-navy-deep/40 p-6">
            <p className="font-display text-2xl">{contentText(content,"footer","heading","Join the STEILZA circle")}</p>
          <p className="mt-2 text-sm text-on-navy-muted">{contentText(content,"footer","description","New collections, studio stories and gifting ideas — never spam.")}</p>
          <div className="mt-5">
            <NewsletterForm tone="dark" />
          </div>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-10 sm:grid-cols-4">
          <FooterCol title="STEILZA">
            <Link to="/our-story" className={linkCls}>About Us</Link>
            <Link to="/our-story" className={linkCls}>Our Story</Link>
            <Link to="/collections" className={linkCls}>Collections</Link>
            <Link to="/contact" className={linkCls}>Contact</Link>
            <Link to="/auth" className={linkCls}>Store admin</Link>
          </FooterCol>
          <FooterCol title="Shop">
            {categories.map((c) => (
              <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }} className={linkCls}>
                {c.name}
              </Link>
            ))}
            <Link to="/shop" className={linkCls}>Shop All</Link>
          </FooterCol>
          <FooterCol title="Customer Care">
            {(Object.keys(helpPages) as HelpSlug[]).map((slug) => (
              <Link key={slug} to="/help/$page" params={{ page: slug }} className={linkCls}>
                {helpPages[slug]}
              </Link>
            ))}
          </FooterCol>
          <FooterCol title="Social">
            <a href={siteSettings.social.instagram} target="_blank" rel="noreferrer" className={`${linkCls} inline-flex items-center gap-2`}>
              <Instagram className="size-4" /> Instagram
            </a>
            <a href={siteSettings.social.facebook} target="_blank" rel="noreferrer" className={`${linkCls} inline-flex items-center gap-2`}>
              <Facebook className="size-4" /> Facebook
            </a>
            <a href={siteSettings.social.pinterest} target="_blank" rel="noreferrer" className={`${linkCls} inline-flex items-center gap-2`}>
              <PinterestIcon /> Pinterest
            </a>
          </FooterCol>
        </div>
      </div>
      <div className="border-t border-navy-line">
        <div className="container-lux flex flex-col items-center justify-between gap-3 py-6 text-xs text-on-navy-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {contentText(content,"footer","copyright","STEILZA. Handcrafted in India.")}</p>
          <p>{managed ? "Prices in INR" : "Prices in INR · Demo catalogue — not live inventory"}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-5 text-gold">{title}</p>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function PinterestIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M10.5 20.5 12.6 11M9.6 14.2c-.9-2.9 1-6.2 3.9-6.2 2.4 0 3.7 1.7 3.7 3.7 0 2.6-1.4 4.6-3.3 4.6-1 0-1.7-.8-1.5-1.8" strokeLinecap="round" />
    </svg>
  );
}
