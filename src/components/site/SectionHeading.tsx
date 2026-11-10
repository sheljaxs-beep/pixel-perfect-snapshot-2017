import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
  tone = "light",
  className,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "center" | "left";
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" ? "mx-auto text-center" : "", className)}>
      {eyebrow && <p className={cn("eyebrow mb-4", tone === "dark" ? "text-gold" : "text-gold")}>{eyebrow}</p>}
      <h2 className={cn("display-lg", tone === "dark" && "text-on-navy")}>{title}</h2>
      <span className={cn("gold-rule mt-6", align === "center" && "mx-auto")} />
      {intro && <p className={cn("mt-6 leading-relaxed", tone === "dark" ? "text-on-navy-muted" : "text-muted-foreground")}>{intro}</p>}
    </div>
  );
}
