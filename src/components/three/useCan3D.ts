import { useEffect, useState } from "react";

/**
 * True only on hover-capable desktop screens ≥1024px with WebGL and no reduced-motion preference.
 * Phones, tablets and reduced-motion visitors get the still photo hero instead.
 */
export function useCan3D() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
    const update = () => setOk(webgl && desktop.matches && !reduce.matches);
    update();
    desktop.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);
  return ok;
}
