import { useState } from "react";
import { cn } from "@/lib/utils";

/** Main image with hover zoom (desktop) and thumbnail switcher. */
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col">
        {images.map((src, i) => (
          <button
            key={src}
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1}`}
            aria-current={active === i}
            className={cn(
              "aspect-square w-20 shrink-0 cursor-pointer overflow-hidden border bg-card transition-colors",
              active === i ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
            )}
          >
            <img src={src} alt="" width={80} height={80} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <div
        className="relative aspect-square flex-1 cursor-zoom-in overflow-hidden bg-card"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <img
          src={images[active]}
          alt={alt}
          width={1024}
          height={1024}
          className="h-full w-full object-cover transition-transform duration-200 ease-out"
          style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
        <p className="eyebrow pointer-events-none absolute right-4 bottom-4 hidden bg-background/85 px-3 py-1.5 text-[9px] text-primary md:block">
          Hover to zoom
        </p>
      </div>
    </div>
  );
}
