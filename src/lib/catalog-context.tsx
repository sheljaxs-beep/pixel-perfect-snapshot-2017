import { createContext, useContext, useMemo, type ReactNode } from "react";
import { products, categories, collections, siteSettings, type Product, type Category, type Collection } from "./catalog";

export interface CatalogValue { products: Product[]; categories: Category[]; collections: Collection[]; siteSettings: typeof siteSettings; content: Record<string, Record<string, unknown>>; managed: boolean }
const CatalogContext = createContext<CatalogValue>({ products, categories, collections, siteSettings, content: {}, managed: false });
export function CatalogProvider({ value, children }: { value: CatalogValue; children: ReactNode }) { return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>; }
export function useCatalog() {
  const value = useContext(CatalogContext);
  return useMemo(() => ({ ...value,
    getProduct: (slug: string) => value.products.find((item) => item.slug === slug),
    getCategory: (slug: string) => value.categories.find((item) => item.slug === slug),
    getCollection: (slug: string) => value.collections.find((item) => item.slug === slug),
    newArrivals: () => value.products.filter((item) => item.isNew).sort((a,b) => b.createdAt.localeCompare(a.createdAt)),
    bestsellers: () => value.products.filter((item) => item.isBestseller),
    relatedProducts: (product: Product, n=4) => value.products.filter((item) => item.slug !== product.slug).sort((a,b) => Number(b.category===product.category)-Number(a.category===product.category)).slice(0,n),
    allColours: [...new Set(value.products.flatMap((item) => item.colours))].sort(),
    searchProducts: (query: string) => value.products.filter((item) => query.trim() && [item.name,item.category,item.material,...item.colours].join(" ").toLowerCase().includes(query.trim().toLowerCase())),
  }), [value]);
}