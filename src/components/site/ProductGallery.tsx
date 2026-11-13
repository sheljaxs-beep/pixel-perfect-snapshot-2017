import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Main image with soft cross-fade between photos, hover zoom (desktop), swipe (touch) and thumbnails. */
export function ProductGallery({ images, alt, compact = false }: { images: string[]; alt: string; compact?: boolean }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const go = (i: number) => setActive((i + images.length) % images.length);

  return (
    <div className={cn("flex min-w-0 flex-col-reverse gap-4", !compact && "md:flex-row")}>
      <div className={cn("no-scrollbar flex gap-3 overflow-x-auto", !compact && "md:w-20 md:flex-col")}>
        {images.map((src, i) => (
          <button
            key={src}
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1}`}
            aria-current={active === i}
            className={cn(
              "aspect-square shrink-0 cursor-pointer overflow-hidden rounded-sm border bg-card transition-all duration-300",
              compact ? "w-16" : "w-20",
              active === i ? "border-gold" : "border-transparent opacity-60 hover:opacity-100",
            )}
          >
            <img src={src} alt="" width={80} height={80} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <div
        className={cn("shadow-card relative isolate aspect-square flex-1 cursor-zoom-in overflow-hidden bg-card", compact ? "rounded-lg" : "rounded-xl")}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={active}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            drag={images.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -50) go(active + 1);
              else if (info.offset.x > 50) go(active - 1);
            }}
          >
            <img
              src={images[active]}
              alt={alt}
              width={1024}
              height={1024}
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-200 ease-out"
              style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : {}}
            />
          </motion.div>
        </AnimatePresence>
        {images.length > 1 && (
          <div className="pointer-events-none absolute bottom-4 left-4 flex gap-1.5 md:hidden">
            {images.map((src, i) => (
              <span key={src} className={cn("h-0.5 w-5 rounded-full transition-colors", i === active ? "bg-gold" : "bg-background/70")} />
            ))}
          </div>
        )}
        <p className="eyebrow pointer-events-none absolute right-4 bottom-4 hidden rounded-xs bg-background/85 px-3 py-1.5 text-[9px] text-primary md:block">
          Hover to zoom
        </p>
      </div>
    </div>
  );
}
