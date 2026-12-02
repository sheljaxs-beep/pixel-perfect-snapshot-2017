import { useCatalog } from "@/lib/catalog-context";
import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { formatINR, effectivePrice } from "@/lib/catalog";

export function SearchOverlay({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { categories, searchProducts } = useCatalog();
  const [q, setQ] = useState("");
  const results = useMemo(() => searchProducts(q), [q, searchProducts]);
  const close = () => {
    onOpenChange(false);
    setQ("");
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-primary/60 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 top-0 z-50 max-h-[85vh] overflow-y-auto rounded-b-xl bg-background shadow-lift data-[state=open]:animate-in data-[state=open]:slide-in-from-top">
          <Dialog.Title className="sr-only">Search STEILZA</Dialog.Title>
          <Dialog.Description className="sr-only">Search products by name, colour or collection</Dialog.Description>
          <div className="container-lux py-8">
            <div className="flex items-center gap-4 rounded-md border border-input bg-card px-5 py-3 shadow-card transition-colors focus-within:border-gold">
              <Search className="size-5 shrink-0 text-gold" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search earrings, ocean, floral…"
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent font-display text-2xl text-primary outline-none placeholder:text-muted-foreground md:text-3xl"
              />
              <Dialog.Close aria-label="Close search" className="cursor-pointer text-primary hover:text-gold">
                <X className="size-6" />
              </Dialog.Close>
            </div>

            {q.trim() === "" ? (
              <div className="pt-6">
                <p className="eyebrow mb-4 text-muted-foreground">Popular categories</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      to="/shop/$category"
                      params={{ category: c.slug }}
                      onClick={close}
                      className="eyebrow rounded-sm border border-border px-4 py-2 text-primary transition-colors hover:border-gold hover:text-gold"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : results.length === 0 ? (
              <p className="pt-8 text-muted-foreground">
                No pieces match “{q}”. Try a colour like <em>blue</em> or a collection like <em>golden</em>.
              </p>
            ) : (
              <ul className="grid gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to="/product/$slug"
                      params={{ slug: p.slug }}
                      onClick={close}
                      className="group flex items-center gap-4"
                    >
                      <img src={p.images[0]} alt="" width={80} height={80} loading="lazy" className="size-20 shrink-0 rounded-sm bg-card object-cover" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg text-primary group-hover:text-gold">{p.name}</p>
                        <p className="text-sm text-muted-foreground">{formatINR(effectivePrice(p))}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
