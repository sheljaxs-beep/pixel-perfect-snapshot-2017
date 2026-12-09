import { useCatalog } from "@/lib/catalog-context";
import { contentText } from "@/lib/site-content";
import { Link } from "@tanstack/react-router";
import wmGold from "@/assets/brand/steilza-logo-wm_gold.png.asset.json";
import wmNavy from "@/assets/brand/steilza-logo-wm_navy.png.asset.json";
import fullGold from "@/assets/brand/steilza-logo-full_gold.png.asset.json";
import { cn } from "@/lib/utils";

export function Wordmark({ tone = "gold", className }: { tone?: "gold" | "navy"; className?: string }) {
  const { content } = useCatalog();
  return (
    <Link to="/" aria-label="STEILZA — home" className={cn("inline-flex shrink-0 items-center", className)}>
      <img
        src={contentText(content,"branding",tone === "gold" ? "wordmarkGold" : "wordmarkNavy",tone === "gold" ? wmGold.url : wmNavy.url)}
        alt="STEILZA"
        width={900}
        height={100}
        className="h-4 w-auto sm:h-[18px]"
      />
    </Link>
  );
}

export function FullLogo({ className }: { className?: string }) {
  const { content } = useCatalog();
  return <img src={contentText(content,"branding","fullLogo",fullGold.url)} alt="STEILZA" width={700} height={410} className={cn("h-auto", className)} />;
}
