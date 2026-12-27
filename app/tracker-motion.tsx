"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function TrackerMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const bursts = new Set<Animation>();

    function burst(event: Event) {
      const input = event.target;
      if (reduced.matches || !(input instanceof HTMLInputElement) || input.type !== "checkbox" || !input.checked) return;
      const actions = input.closest(".problem-actions");
      if (!actions) return;

      for (let index = 0; index < 7; index++) {
        const dot = document.createElement("i");
        dot.className = "solve-spark";
        dot.setAttribute("aria-hidden", "true");
        actions.append(dot);
        const angle = index * Math.PI * 2 / 7;
        const movement = dot.animate([
          { transform: "translate(0, 0)", opacity: 1 },
          { transform: `translate(${Math.cos(angle) * 24}px, ${Math.sin(angle) * 24}px)`, opacity: 0 },
        ], { duration: 400, easing: "ease-out" });
        bursts.add(movement);
        const remove = () => { dot.remove(); bursts.delete(movement); };
        movement.addEventListener("finish", remove, { once: true });
        movement.addEventListener("cancel", remove, { once: true });
      }
    }

    root.addEventListener("change", burst);
    return () => {
      root.removeEventListener("change", burst);
      for (const movement of bursts) movement.cancel();
      root.querySelectorAll(".solve-spark").forEach((dot) => dot.remove());
    };
  }, []);

  return <div ref={scope}>{children}</div>;
}
