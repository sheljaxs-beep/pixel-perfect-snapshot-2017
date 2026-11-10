import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef } from "react";
import { useRichMotion } from "./useFinePointer";

/** Restrained magnetic pull toward the pointer (desktop only). Keyboard focus and clicks are unaffected. */
export function Magnetic({ strength = 0.18, children, className }: { strength?: number; children: React.ReactNode; className?: string }) {
  const rich = useRichMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  return (
    <motion.div
      ref={ref}
      className={className ?? "inline-block"}
      style={rich ? { x, y } : undefined}
      onPointerMove={(e) => {
        if (!rich || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}
