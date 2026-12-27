"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import type { Problem } from "./problem-links";
import type { ProgressByProblem } from "@/lib/progress";
import { SceneErrorBoundary } from "./scene-error-boundary";

const Scene = dynamic(() => import("./three-scene"), { ssr: false });

export function SceneSlot({ mode, problems = [], progress = {}, onTopic }: {
  mode: "galaxy" | "ambient" | "login";
  problems?: Problem[];
  progress?: ProgressByProblem;
  onTopic?: (topic: string) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  const [available, setAvailable] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let context: WebGL2RenderingContext | null;
    try {
      context = document.createElement("canvas").getContext("webgl2");
    } catch {
      return;
    }
    if (!context) return;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(motion.matches);
    const ready = requestAnimationFrame(() => {
      updateMotion();
      setAvailable(true);
    });
    motion.addEventListener("change", updateMotion);
    return () => { cancelAnimationFrame(ready); motion.removeEventListener("change", updateMotion); };
  }, []);
  useEffect(() => {
    if (!available || hidden || !root.current) return;
    let visible = false;
    const update = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(root.current);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [available, hidden]);
  if (!available) return null;
  return <section ref={root} className={`scene-slot scene-${mode}`} aria-label={mode === "galaxy" ? "Progress galaxy" : undefined}
    aria-hidden={mode !== "galaxy" || undefined}>
    {mode === "galaxy" && <div className="scene-heading"><h2>Progress galaxy</h2>
      <Button label={hidden ? "Show galaxy" : "Hide galaxy"} variant="ghost" onClick={() => setHidden(!hidden)} /></div>}
    {!hidden && <SceneErrorBoundary>
      <Scene mode={mode} problems={problems} progress={progress} onTopic={onTopic}
        active={active} reduced={reduced} />
    </SceneErrorBoundary>}
  </section>;
}
