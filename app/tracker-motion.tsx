"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";

export function TrackerMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const media = gsap.matchMedia(root);
    // Register callbacks in the media context. An outer context can form a
    // cycle with this one when a wrapped callback runs during setup.
    media.add("(prefers-reduced-motion: no-preference)", (_context, contextSafe) => {
      if (!contextSafe) return;
      const safe = <T extends unknown[]>(callback: (...args: T) => void) => {
        const wrapped = contextSafe(callback);
        return (...args: T) => { wrapped(...args); };
      };
      const seen = new WeakSet<Element>();
      const numbers = new WeakMap<HTMLElement, number>();
      const observer = new IntersectionObserver(safe((entries: IntersectionObserverEntry[]) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (target.classList.contains("problem-row")) {
            gsap.from(target, { y: 9, opacity: .45, duration: .28, clearProps: "transform,opacity" });
          } else {
            gsap.from(target.querySelectorAll(".heatmap-day"), {
              opacity: .2, scale: .65, duration: .26, stagger: { amount: .65 },
              clearProps: "transform,opacity",
            });
          }
        }
      }), { threshold: .08 });
      const scan = safe(() => {
        for (const element of root.querySelectorAll<HTMLElement>("[data-count]")) {
          const target = Number(element.dataset.count);
          const previous = numbers.get(element) ?? 0;
          if (numbers.get(element) === target) continue;
          numbers.set(element, target);
          const counter = { value: previous };
          gsap.to(counter, { value: target, duration: .42, onUpdate: () => {
            if (numbers.get(element) === target && element.firstChild) {
              element.firstChild.nodeValue = String(Math.round(counter.value));
            }
          } });
        }
        for (const element of root.querySelectorAll(".problem-row, .heatmap")) {
          if (seen.has(element)) continue;
          seen.add(element);
          observer.observe(element);
        }
        for (const circle of root.querySelectorAll(".wheel-fill")) {
          if (seen.has(circle)) continue;
          seen.add(circle);
          const dash = circle.getAttribute("stroke-dasharray") ?? "0 1000";
          gsap.fromTo(circle, { strokeDasharray: "0 1000" }, { strokeDasharray: dash, duration: .8, clearProps: "strokeDasharray" });
        }
      });
      scan();
      const mutations = new MutationObserver(scan);
      mutations.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-count"] });
      const tilt = safe((event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !matchMedia("(min-width: 701px)").matches) return;
        const card = (event.target as Element).closest(".dashboard-card");
        if (!card) return;
        const { left, top, width, height } = card.getBoundingClientRect();
        gsap.to(card, { transformPerspective: 750, rotationX: (0.5 - (event.clientY - top) / height) * 5,
          rotationY: ((event.clientX - left) / width - 0.5) * 5, duration: .25, overwrite: true });
      });
      const reset = safe((event: PointerEvent) => {
        const card = (event.target as Element).closest(".dashboard-card");
        if (card && (!(event.relatedTarget instanceof Node) || !card.contains(event.relatedTarget))) {
          gsap.to(card, { rotationX: 0, rotationY: 0, duration: .24, clearProps: "transform", overwrite: true });
        }
      });
      const reveal = safe((event: MouseEvent) => {
        const target = event.target as Element;
        const picker = target.closest(".picker button");
        const trigger = target.closest(".astryx-collapsible-trigger");
        if (picker) gsap.fromTo(".picker [role=status]", { rotationX: -80, opacity: .25, x: -8 },
          { rotationX: 0, opacity: 1, x: 0, duration: .45, clearProps: "transform,opacity" });
        if (trigger?.getAttribute("aria-expanded") === "true") {
          const panel = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
          if (panel) gsap.from(panel, { opacity: .2, clipPath: "inset(0 0 90% 0)", duration: .28, clearProps: "opacity,clipPath" });
        }
      });
      const pop = safe((event: Event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || input.type !== "checkbox" || !input.checked) return;
        const actions = input.closest(".problem-actions");
        if (!actions) return;
        gsap.fromTo(actions.firstElementChild, { scale: .86 }, { scale: 1, ease: "back.out(3)", duration: .34, clearProps: "transform" });
        const sparks = Array.from({ length: 7 }, () => {
          const dot = document.createElement("i");
          dot.className = "solve-spark";
          dot.setAttribute("aria-hidden", "true");
          actions.append(dot);
          return dot;
        });
        gsap.to(sparks, { x: (index) => Math.cos(index * .898) * 28, y: (index) => Math.sin(index * .898) * 28,
          opacity: 0, duration: .45, onComplete: () => sparks.forEach((dot) => dot.remove()) });
      });
      root.addEventListener("pointermove", tilt);
      root.addEventListener("pointerout", reset);
      root.addEventListener("click", reveal);
      root.addEventListener("change", pop);
      return () => {
        observer.disconnect();
        mutations.disconnect();
        root.removeEventListener("pointermove", tilt);
        root.removeEventListener("pointerout", reset);
        root.removeEventListener("click", reveal);
        root.removeEventListener("change", pop);
        root.querySelectorAll(".solve-spark").forEach((dot) => dot.remove());
        root.querySelectorAll<HTMLElement>("[data-count]").forEach((element) => {
          if (element.firstChild?.nodeType === Node.TEXT_NODE) {
            element.firstChild.nodeValue = element.dataset.count ?? "";
          }
        });
      };
    });
    return () => media.revert();
  }, []);
  return <div ref={scope}>{children}</div>;
}
