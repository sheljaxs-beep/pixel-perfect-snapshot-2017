import { useCatalog } from "@/lib/catalog-context";
import { SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { emptyFilters,
  filterAndSort,
  sortLabels,
  type Filters,
  type Product,
  type SortKey } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { ProductCard } from "./ProductCard";

const PAGE = 8;
const priceBands = [
  { label: "Under ₹1,500", value: 1500 },
  { label: "Under ₹2,500", value: 2500 },
  { label: "Under ₹3,500", value: 3500 },
];

export function ProductListing({
  products,
  hide = [],
}: {
  products: Product[];
  hide?: ("category" | "collection")[];
}) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<SortKey>("featured");
  const [visible, setVisible] = useState(PAGE);
  const [sheetOpen, setSheetOpen] = useState(false);

  const results = useMemo(() => filterAndSort(products, filters, sort), [products, filters, sort]);
  const activeCount =
    filters.categories.length + filters.collections.length + filters.colours.length + (filters.maxPrice ? 1 : 0) + (filters.inStockOnly ? 1 : 0) + (filters.newOnly ? 1 : 0);

  const update = (f: Filters) => {
    setFilters(f);
    setVisible(PAGE);
  };

  const panel = <FilterPanel filters={filters} onChange={update} hide={hide} />;

  return (
    <div className="container-lux py-12 md:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-4">
          <Button variant="outline-dark" size="sm" className="lg:hidden" onClick={() => setSheetOpen(true)}>
            <SlidersHorizontal /> Filters {activeCount > 0 && `(${activeCount})`}
          </Button>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {results.length} {results.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="sort" className="eyebrow hidden text-muted-foreground sm:block">
            Sort by
          </label>
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger id="sort" className="h-10 w-48 rounded-md border-input bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(sortLabels) as SortKey[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {sortLabels[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          {panel}
          {activeCount > 0 && (
            <button onClick={() => update(emptyFilters)} className="eyebrow mt-8 cursor-pointer text-primary underline decoration-gold underline-offset-8">
              Clear all filters
            </button>
          )}
        </aside>

        <div>
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-24 text-center">
              <p className="font-display text-3xl text-primary">No pieces match these filters</p>
              <p className="mt-3 text-sm text-muted-foreground">Try removing a filter or two to see more of the collection.</p>
              <Button variant="outline-dark" className="mt-8" onClick={() => update(emptyFilters)}>
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 xl:grid-cols-3">
                {results.slice(0, visible).map((p, i) => (
                  <ProductCard key={p.slug} product={p} priority={i < 3} />
                ))}
              </div>
              {visible < results.length && (
                <div className="mt-16 text-center">
                  <p className="mb-4 text-xs text-muted-foreground">
                    Showing {visible} of {results.length}
                  </p>
                  <Button variant="outline-dark" size="lg" onClick={() => setVisible((v) => v + PAGE)}>
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="left" className="flex w-[88%] max-w-sm flex-col overflow-y-auto">
          <SheetTitle className="font-display text-2xl font-normal text-primary">Filters</SheetTitle>
          <SheetDescription className="sr-only">Refine the products shown</SheetDescription>
          <div className="flex-1">{panel}</div>
          <div className="flex gap-3 border-t border-border pt-4">
            <Button variant="outline-dark" className="flex-1" onClick={() => update(emptyFilters)}>
              Clear
            </Button>
            <Button variant="navy" className="flex-1" onClick={() => setSheetOpen(false)}>
              Show {results.length}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function toggle<T>(arr: T[], v: T) {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

function FilterPanel({ filters, onChange, hide }: { filters: Filters; onChange: (f: Filters) => void; hide: string[] }) {
  const { categories, collections, allColours } = useCatalog();
  return (
    <div className="space-y-9">
      {!hide.includes("category") && (
        <Group title="Category">
          {categories.map((c) => (
            <CheckRow
              key={c.slug}
              id={`cat-${c.slug}`}
              label={c.name}
              checked={filters.categories.includes(c.slug)}
              onChange={() => onChange({ ...filters, categories: toggle(filters.categories, c.slug) })}
            />
          ))}
        </Group>
      )}
      {!hide.includes("collection") && (
        <Group title="Collection">
          {collections.map((c) => (
            <CheckRow
              key={c.slug}
              id={`col-${c.slug}`}
              label={c.name}
              checked={filters.collections.includes(c.slug)}
              onChange={() => onChange({ ...filters, collections: toggle(filters.collections, c.slug) })}
            />
          ))}
        </Group>
      )}
      <Group title="Price">
        {priceBands.map((b) => (
          <CheckRow
            key={b.value}
            id={`price-${b.value}`}
            label={b.label}
            checked={filters.maxPrice === b.value}
            onChange={() => onChange({ ...filters, maxPrice: filters.maxPrice === b.value ? null : b.value })}
          />
        ))}
      </Group>
      <Group title="Colour">
        <div className="flex flex-wrap gap-2">
          {allColours.map((c) => {
            const on = filters.colours.includes(c);
            return (
              <button
                key={c}
                aria-pressed={on}
                onClick={() => onChange({ ...filters, colours: toggle(filters.colours, c) })}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1 rounded-sm border px-3 py-1.5 text-xs transition-colors",
                  on ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground hover:border-gold",
                )}
              >
                {c}
                {on && <X className="size-3" />}
              </button>
            );
          })}
        </div>
      </Group>
      <Group title="Availability">
        <CheckRow id="in-stock" label="In stock only" checked={filters.inStockOnly} onChange={() => onChange({ ...filters, inStockOnly: !filters.inStockOnly })} />
        <CheckRow id="new-only" label="New arrivals" checked={filters.newOnly} onChange={() => onChange({ ...filters, newOnly: !filters.newOnly })} />
      </Group>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-4 text-primary">{title}</legend>
      <div className="space-y-3">{children}</div>
    </fieldset>
  );
}

function CheckRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center gap-3">
      <Checkbox id={id} checked={checked} onCheckedChange={onChange} className="rounded-[4px] border-input data-[state=checked]:border-primary data-[state=checked]:bg-primary" />
      <label htmlFor={id} className="cursor-pointer text-sm text-foreground/85">
        {label}
      </label>
    </div>
  );
}
