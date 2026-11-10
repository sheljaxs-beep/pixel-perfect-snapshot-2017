import { useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef } from "react";
import { useRichMotion } from "./useFinePointer";

/** Subtle champagne glow that trails the cursor on desktop. Purely decorative. */
export function CursorGlow() {
  const rich = useRichMotion();
  const x = useSpring(useMotionValue(-400), { stiffness: 120, damping: 22 });
  const y = useSpring(useMotionValue(-400), { stiffness: 120, damping: 22 });
  useEffect(() => {
    if (!rich) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [rich, x, y]);
  if (!rich) return null;
  return <motion.div aria-hidden className="cursor-glow pointer-events-none fixed top-0 left-0 z-[60]" style={{ x, y }} />;
}

/** Thin gold progress line while a page is loading. */
export function RouteProgress() {
  const loading = useRouterState({ select: (s) => s.status === "pending" });
  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          aria-hidden
          className="fixed inset-x-0 top-0 z-[70] h-0.5 origin-left bg-gold"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.85, transition: { duration: 1.6, ease: "easeOut" } }}
          exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.3 } }}
        />
      )}
    </AnimatePresence>
  );
}

/** Gentle fade on each page change; never blocks navigation. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const first = useRef(true);
  useEffect(() => {
    first.current = false;
  }, []);
  return (
    <motion.div key={path} initial={first.current ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
