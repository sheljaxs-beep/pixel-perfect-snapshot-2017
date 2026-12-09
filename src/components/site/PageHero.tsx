import { useCatalog } from "@/lib/catalog-context";
import { contentText } from "@/lib/site-content";
import { useRouterState } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  crumbs = [],
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  image?: string;
  crumbs?: { label: string }[];
}) {
  const { content } = useCatalog();
  const pathname = useRouterState({select:state=>state.location.pathname});
  const key = "page-"+pathname.replace(/^\//,"").replace(/\/$/,"");
  title = contentText(content,key,"heading",title); eyebrow = contentText(content,key,"eyebrow",eyebrow ?? ""); intro = contentText(content,key,"description",intro ?? ""); image = contentText(content,key,"image",image ?? "");
  return (
    <section className="curve-bottom relative isolate overflow-hidden bg-navy">
      {image && (
        <>
          <img src={image} alt="" aria-hidden width={1600} height={600} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45" />
          <div className="veil-left absolute inset-0 -z-10" />
        </>
      )}
      <div className="container-lux py-16 md:py-24">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-on-navy-muted">
          <Link to="/" className="hover:text-gold">
            Home
          </Link>
          {crumbs.map((c) => (
            <span key={c.label} className="flex items-center gap-2">
              <ChevronRight className="size-3" /> <span>{c.label}</span>
            </span>
          ))}
        </nav>
        {eyebrow && <p className="eyebrow mt-8 text-gold">{eyebrow}</p>}
        <h1 className="display-xl mt-4 max-w-3xl text-on-navy">{title}</h1>
        {intro && <p className="mt-6 max-w-xl text-on-navy-muted md:text-lg">{intro}</p>}
      </div>
    </section>
  );
}
