import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useRichMotion } from "./useFinePointer";

const spring = { stiffness: 160, damping: 18, mass: 0.6 };

/**
 * Perspective card: tilts toward the pointer, lifts, and exposes `--mx/--my` (0–1) for sheen.
 * Use <TiltLayer depth> children to move inner layers in parallax. Inert on touch / reduced motion.
 */
export function Tilt({
  max = 7,
  className,
  surfaceClassName,
  children,
}: {
  max?: number;
  className?: string;
  /** Classes for the moving surface itself, e.g. a custom shape so the hover shadow follows it. */
  surfaceClassName?: string;
  children: React.ReactNode;
}) {
  const rich = useRichMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hover = useMotionValue(0);
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const lift = useSpring(useTransform(hover, [0, 1], [0, -8]), spring);

  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        ref={ref}
        data-tilt=""
        className={cn("tilt-surface relative h-full", surfaceClassName)}
        style={rich ? { rotateX: rx, rotateY: ry, y: lift, transformStyle: "preserve-3d" } : {}}
        onPointerMove={(e) => {
          if (!rich || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          px.set(x);
          py.set(y);
          ref.current.style.setProperty("--mx", `${x * 100}%`);
          ref.current.style.setProperty("--my", `${y * 100}%`);
        }}
        onPointerEnter={() => rich && hover.set(1)}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
          hover.set(0);
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Soft gold light that follows the pointer across a Tilt surface. */
export function TiltSheen({ className }: { className?: string }) {
  return <span aria-hidden className={cn("tilt-sheen pointer-events-none absolute inset-0", className)} />;
}
