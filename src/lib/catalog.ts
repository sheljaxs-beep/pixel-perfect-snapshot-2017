/**
 * Phase 1 demo catalogue. Every product here is DEMO data with placeholder INR
 * prices — it is replaced by database-driven products in Phase 2 and must never be
 * published as real inventory.
 */
import heroModel from "@/assets/hero-model.jpg";
import storyArtisan from "@/assets/story-artisan-hands.jpg";
import catEarrings from "@/assets/category-earrings.jpg";
import catPendants from "@/assets/category-pendants.jpg";
import catNecklaces from "@/assets/category-necklaces.jpg";
import catRings from "@/assets/category-rings.jpg";
import catBracelets from "@/assets/category-bracelets.jpg";
import pBotanical from "@/assets/product-botanical-bloom-earrings.jpg";
import pOceanPendant from "@/assets/product-ocean-whisper-pendant.jpg";
import pGoldenPetal from "@/assets/product-golden-petal-ring.jpg";
import pMidnight from "@/assets/product-midnight-floral-necklace.jpg";
import pCelestial from "@/assets/product-celestial-art-bracelet.jpg";
import pPink from "@/assets/product-pink-blossom-earrings.jpg";
import pAurora from "@/assets/product-aurora-resin-pendant.jpg";
import pFloralRing from "@/assets/product-floral-essence-ring.jpg";
import pOceanMist from "@/assets/product-ocean-mist-bracelet.jpg";
import pGoldenAura from "@/assets/product-golden-aura-necklace.jpg";

export const images = { heroModel, storyArtisan };

export type CategorySlug = "earrings" | "pendants" | "necklaces" | "rings" | "bracelets";

export interface Category {
  slug: CategorySlug;
  name: string;
  tagline: string;
  image: string;
}

export interface Collection {
  slug: string;
  name: string;
  description: string;
  image: string;
}

export interface Product {
  slug: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  category: CategorySlug;
  collection: string;
  images: string[];
  dimensions: string;
  material: string;
  colours: string[];
  stock: number;
  isNew: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
  /** Higher = sold more; used for "Bestselling" sort until real order data exists. */
  popularity: number;
  createdAt: string;
  isDemo: boolean;
}

export const categories: Category[] = [
  { slug: "earrings", name: "Earrings", tagline: "Petals, suspended in light", image: catEarrings },
  { slug: "pendants", name: "Pendants", tagline: "Tiny worlds to hold close", image: catPendants },
  { slug: "necklaces", name: "Necklaces", tagline: "Art that frames you", image: catNecklaces },
  { slug: "rings", name: "Rings", tagline: "Colour on every gesture", image: catRings },
  { slug: "bracelets", name: "Bracelets", tagline: "Wearable little masterpieces", image: catBracelets },
];

export const collections: Collection[] = [
  { slug: "botanical-dreams", name: "Botanical Dreams", description: "Real pressed flowers and fern, preserved in crystal-clear resin.", image: pBotanical },
  { slug: "ocean-whispers", name: "Ocean Whispers", description: "Waves, foam and sea-glass blues, poured by hand.", image: pOceanPendant },
  { slug: "golden-aura", name: "Golden Aura", description: "Gold-leaf-inspired designs that catch every ray of light.", image: pGoldenAura },
  { slug: "floral-essence", name: "Floral Essence", description: "Joyful, colourful floral creations for every day.", image: pFloralRing },
  { slug: "midnight-elegance", name: "Midnight Elegance", description: "Sophisticated dark-toned pieces with a quiet shimmer.", image: pMidnight },
  { slug: "celestial-art", name: "Celestial Art", description: "Abstract and galaxy-inspired creations, full of stardust.", image: pCelestial },
];

const P = (p: Omit<Product, "isDemo">): Product => ({ ...p, isDemo: true });

export const products: Product[] = [
  P({ slug: "botanical-bloom-earrings", sku: "STZ-ER-001", name: "Botanical Bloom Earrings", description: "Teardrop earrings holding a tiny meadow of pressed wildflowers and fern, framed in a fine gold-tone bezel. Each pair is composed by hand, so no two are ever quite the same.", price: 2490, category: "earrings", collection: "botanical-dreams", images: [pBotanical, catEarrings], dimensions: "Drop 4.5 cm · Width 2 cm", material: "Clear resin, pressed botanicals, gold-tone hooks", colours: ["Ivory", "Blush", "Green"], stock: 8, isNew: true, isBestseller: true, isFeatured: true, popularity: 96, createdAt: "2026-10-28" }),
  P({ slug: "ocean-whisper-pendant", sku: "STZ-PD-001", name: "Ocean Whisper Pendant", description: "A round pendant poured in layers of deep blue, turquoise and white to capture a wave breaking on the shore. Comes on a delicate gold-tone chain.", price: 2890, category: "pendants", collection: "ocean-whispers", images: [pOceanPendant, catPendants], dimensions: "Pendant 3 cm diameter · Chain 45 cm", material: "Pigmented resin, gold-tone bezel and chain", colours: ["Blue", "Turquoise", "White"], stock: 5, isNew: true, isBestseller: true, isFeatured: true, popularity: 92, createdAt: "2026-10-25" }),
  P({ slug: "golden-petal-resin-ring", sku: "STZ-RG-001", name: "Golden Petal Resin Ring", description: "A softly domed resin ring with a single golden petal floating among gold-leaf flakes. Bold yet light to wear.", price: 1690, salePrice: 1490, category: "rings", collection: "golden-aura", images: [pGoldenPetal, catRings], dimensions: "Band width 1.2 cm · Sizes 6–9", material: "Clear resin, pressed petal, gold-leaf flakes", colours: ["Gold", "Yellow"], stock: 12, isNew: false, isBestseller: true, isFeatured: false, popularity: 88, createdAt: "2026-09-12" }),
  P({ slug: "midnight-floral-necklace", sku: "STZ-NK-001", name: "Midnight Floral Necklace", description: "An elongated oval of midnight resin scattered with white and dusty-rose blossoms and touches of gold. Quietly dramatic.", price: 3290, category: "necklaces", collection: "midnight-elegance", images: [pMidnight, catNecklaces], dimensions: "Pendant 5 × 1.8 cm · Chain 50 cm", material: "Tinted resin, pressed flowers, gold-tone chain", colours: ["Navy", "Rose", "White"], stock: 4, isNew: true, isBestseller: false, isFeatured: true, popularity: 74, createdAt: "2026-11-02" }),
  P({ slug: "celestial-art-bracelet", sku: "STZ-BR-001", name: "Celestial Art Bracelet", description: "A glossy bangle swirling with indigo, violet and stardust — a night sky you can wear.", price: 2690, category: "bracelets", collection: "celestial-art", images: [pCelestial, catBracelets], dimensions: "Inner diameter 6.2 cm · Width 1.4 cm", material: "Pigmented resin, mica shimmer", colours: ["Indigo", "Violet", "Navy"], stock: 0, isNew: false, isBestseller: true, isFeatured: true, popularity: 85, createdAt: "2026-08-30" }),
  P({ slug: "pink-blossom-earrings", sku: "STZ-ER-002", name: "Pink Blossom Earrings", description: "Round drops holding a single pressed cherry blossom each, finished with rose-gold-tone rims. Made for gifting.", price: 1990, category: "earrings", collection: "floral-essence", images: [pPink, catEarrings], dimensions: "Drop 3 cm · Disc 2.2 cm", material: "Clear resin, pressed blossom, rose-gold-tone studs", colours: ["Pink", "Rose Gold"], stock: 10, isNew: true, isBestseller: false, isFeatured: false, popularity: 70, createdAt: "2026-11-05" }),
  P({ slug: "aurora-resin-pendant", sku: "STZ-PD-002", name: "Aurora Resin Pendant", description: "A hexagonal pendant alive with iridescent teal, lavender and gold that shifts with every movement.", price: 2590, salePrice: 2290, category: "pendants", collection: "celestial-art", images: [pAurora, catPendants], dimensions: "Pendant 3.2 cm · Chain 45 cm", material: "Resin, iridescent pigment, gold-tone bezel", colours: ["Teal", "Lavender", "Gold"], stock: 6, isNew: false, isBestseller: false, isFeatured: true, popularity: 66, createdAt: "2026-09-20" }),
  P({ slug: "floral-essence-ring", sku: "STZ-RG-002", name: "Floral Essence Ring", description: "A slim stacking band encircled with tiny colourful blossoms. Wear it alone or stack a few.", price: 1290, category: "rings", collection: "floral-essence", images: [pFloralRing, catRings], dimensions: "Band width 0.5 cm · Sizes 5–9", material: "Clear resin, pressed mini flowers", colours: ["Pink", "Purple", "Yellow"], stock: 15, isNew: true, isBestseller: false, isFeatured: false, popularity: 61, createdAt: "2026-10-30" }),
  P({ slug: "ocean-mist-bracelet", sku: "STZ-BR-002", name: "Ocean Mist Bracelet", description: "Sea-glass resin beads with gold-tone spacers and a hand-painted wave charm at its heart.", price: 1890, category: "bracelets", collection: "ocean-whispers", images: [pOceanMist, catBracelets], dimensions: "Stretch fit · Bead 0.8 cm", material: "Resin beads, gold-tone spacers, elastic cord", colours: ["Aqua", "Blue", "White"], stock: 3, isNew: false, isBestseller: true, isFeatured: false, popularity: 80, createdAt: "2026-09-05" }),
  P({ slug: "golden-aura-necklace", sku: "STZ-NK-002", name: "Golden Aura Necklace", description: "A free-form statement pendant glowing with layered gold leaf — sculptural, warm and unmistakably art.", price: 3890, category: "necklaces", collection: "golden-aura", images: [pGoldenAura, catNecklaces], dimensions: "Pendant 5.5 × 3.5 cm · Chain 50 cm", material: "Resin, gold-leaf flakes, gold-tone chain", colours: ["Gold", "Amber"], stock: 2, isNew: false, isBestseller: false, isFeatured: true, popularity: 77, createdAt: "2026-10-10" }),
];

export const allColours = Array.from(new Set(products.flatMap((p) => p.colours))).sort();

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getCollection = (slug: string) => collections.find((c) => c.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const effectivePrice = (p: Product) => p.salePrice ?? p.price;

export type Availability = "in-stock" | "low-stock" | "sold-out";
export const availability = (p: Product): Availability =>
  p.stock <= 0 ? "sold-out" : p.stock <= 3 ? "low-stock" : "in-stock";

export const availabilityLabel: Record<Availability, string> = {
  "in-stock": "In stock",
  "low-stock": "Only a few left",
  "sold-out": "Sold out",
};

export const newArrivals = () =>
  [...products].filter((p) => p.isNew).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
export const bestsellers = () => products.filter((p) => p.isBestseller);

export const relatedProducts = (p: Product, n = 4) =>
  products
    .filter((x) => x.slug !== p.slug)
    .sort(
      (a, b) =>
        Number(b.category === p.category) * 2 + Number(b.collection === p.collection) -
        (Number(a.category === p.category) * 2 + Number(a.collection === p.collection)),
    )
    .slice(0, n);

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "bestselling";
export const sortLabels: Record<SortKey, string> = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  bestselling: "Bestselling",
};

export interface Filters {
  categories: CategorySlug[];
  collections: string[];
  colours: string[];
  maxPrice: number | null;
  inStockOnly: boolean;
  newOnly: boolean;
}

export const emptyFilters: Filters = {
  categories: [],
  collections: [],
  colours: [],
  maxPrice: null,
  inStockOnly: false,
  newOnly: false,
};

export function filterAndSort(list: Product[], f: Filters, sort: SortKey): Product[] {
  const out = list.filter(
    (p) =>
      (f.categories.length === 0 || f.categories.includes(p.category)) &&
      (f.collections.length === 0 || f.collections.includes(p.collection)) &&
      (f.colours.length === 0 || p.colours.some((c) => f.colours.includes(c))) &&
      (f.maxPrice === null || effectivePrice(p) <= f.maxPrice) &&
      (!f.inStockOnly || p.stock > 0) &&
      (!f.newOnly || p.isNew),
  );
  const sorted = [...out];
  switch (sort) {
    case "featured":
      sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.popularity - a.popularity);
      break;
    case "newest":
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "price-asc":
      sorted.sort((a, b) => effectivePrice(a) - effectivePrice(b));
      break;
    case "price-desc":
      sorted.sort((a, b) => effectivePrice(b) - effectivePrice(a));
      break;
    case "bestselling":
      sorted.sort((a, b) => b.popularity - a.popularity);
      break;
  }
  return sorted;
}

export function searchProducts(q: string): Product[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return products.filter((p) =>
    [p.name, p.category, getCollection(p.collection)?.name ?? "", ...p.colours, p.material]
      .join(" ")
      .toLowerCase()
      .includes(s),
  );
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/** Clearly-labelled demo testimonials for development only. */
export const demoTestimonials = [
  { quote: "The pressed flowers look even more beautiful in person. I get asked about my earrings every time I wear them.", name: "Demo review — Ananya", place: "Bengaluru" },
  { quote: "Bought the ocean pendant as a birthday gift and my sister hasn't taken it off since.", name: "Demo review — Riya", place: "Mumbai" },
  { quote: "Light, elegant and so different from anything else in my jewellery box.", name: "Demo review — Meera", place: "Kochi" },
  { quote: "You can tell each piece is made by hand. The gold flakes catch the light beautifully.", name: "Demo review — Kavya", place: "Delhi" },
];

/** Editable site settings — moves to the database in Phase 2. */
export const siteSettings = {
  announcement: "Discover handcrafted beauty. Explore STEILZA.",
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    pinterest: "https://www.pinterest.com/",
  },
  contactEmail: "hello@steilza.com",
};
