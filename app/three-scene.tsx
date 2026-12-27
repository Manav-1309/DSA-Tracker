"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Color, Object3D, type Group, type InstancedMesh } from "three";
import type { Problem } from "./problem-links";
import type { ProgressByProblem } from "@/lib/progress";

type Mode = "galaxy" | "ambient" | "login";
const colors: Record<string, string> = { Easy: "#00B8A3", Medium: "#FFC01E", Hard: "#EF4743" };
const loginColors = ["#91e9fc", "#b8a7fc", "#ffc524"];
const fraction = (index: number, seed: number) => {
  const value = Math.sin(index * 17.137 + seed * 31.721) * 12753.73;
  return value - Math.floor(value);
};

function Nodes({ mode, problems, progress, reduced, onHover, onTopic }: {
  mode: Mode; problems: Problem[]; progress: ProgressByProblem; reduced: boolean;
  onHover: (title: string) => void; onTopic?: (topic: string) => void;
}) {
  const group = useRef<Group>(null);
  const mesh = useRef<InstancedMesh>(null);
  const pulses = useRef(new Map<number, number>());
  const previous = useRef<ProgressByProblem>(progress);
  const object = useMemo(() => new Object3D(), []);
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (mode !== "ambient" || reduced) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      mouse.current = { x: event.clientX / innerWidth * 2 - 1, y: 1 - event.clientY / innerHeight * 2 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [mode, reduced]);
  const points = useMemo(() => {
    const topics = [...new Set(problems.map((problem) => problem.topic))];
    const mobile = matchMedia("(max-width: 700px)").matches;
    const count = mode === "galaxy" ? problems.length : mode === "ambient" ? (mobile ? 28 : 66) : 14;
    return Array.from({ length: count }, (_, index): [number, number, number] => {
      if (mode !== "galaxy") return [(fraction(index, 2) - .5) * 17, (fraction(index, 3) - .5) * 9, (fraction(index, 4) - .5) * 4];
      const cluster = topics.indexOf(problems[index].topic);
      const angle = cluster * 2.39996;
      const radius = 1.4 + Math.sqrt(cluster) * .8;
      return [Math.cos(angle) * radius + fraction(index, 2) - .5,
        Math.sin(angle) * radius * .64 + fraction(index, 3) - .5,
        (fraction(cluster, 7) - .5) * 3 + fraction(index, 4) - .5];
    });
  }, [mode, problems]);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    points.forEach((point, index) => {
      const problem = problems[index];
      const solved = problem && progress[problem.id]?.solved;
      if (solved && !previous.current[problem.id]?.solved && !reduced) pulses.current.set(index, .65);
      object.position.set(...point);
      object.scale.setScalar(solved ? 1.45 : 1);
      object.updateMatrix();
      mesh.current!.setMatrixAt(index, object.matrix);
      mesh.current!.setColorAt(index, new Color(problem ? colors[problem.difficulty] : mode === "login" ? loginColors[index % loginColors.length] : "#6ee7a0").multiplyScalar(
        problem ? solved ? 1.5 : .32 : mode === "ambient" ? .38 : .85,
      ));
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    previous.current = progress;
  }, [mode, object, points, problems, progress, reduced]);
  useFrame((_state, delta) => {
    if (reduced || !group.current) return;
    group.current.rotation.y += Math.min(delta, .05) * (mode === "galaxy" ? .085 : .045);
    if (mode === "ambient") {
      group.current.position.x += (mouse.current.x * .35 - group.current.position.x) * .025;
      group.current.position.y += (mouse.current.y * .2 - group.current.position.y) * .025;
    }
    for (const [index, time] of pulses.current) {
      const remaining = Math.max(0, time - delta);
      object.position.set(...points[index]);
      object.scale.setScalar(1.45 + Math.sin(remaining / .65 * Math.PI) * 1.3);
      object.updateMatrix();
      mesh.current?.setMatrixAt(index, object.matrix);
      if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
      if (remaining) pulses.current.set(index, remaining);
      else pulses.current.delete(index);
    }
  });
  function problemAt(event: ThreeEvent<PointerEvent | MouseEvent>) {
    return event.instanceId === undefined ? undefined : problems[event.instanceId];
  }
  return <group ref={group}>
    <instancedMesh ref={mesh} args={[undefined, undefined, points.length]}
      onPointerMove={(event) => onHover(problemAt(event)?.title ?? "")} onPointerOut={() => onHover("")}
      onClick={(event) => { const problem = problemAt(event); if (problem && event.delta < 5) onTopic?.(problem.topic); }}>
      <sphereGeometry args={[mode === "ambient" ? .025 : .073, 8, 6]} /><meshBasicMaterial toneMapped={false} />
    </instancedMesh>
    {mode === "login" && points.slice(1).map((point, index) => <Line key={index}
      points={[points[index], point]} color="#8885ce" transparent opacity={.27} />)}
  </group>;
}

export default function ThreeScene({ mode, problems, progress, active, reduced, onTopic }: {
  mode: Mode; problems: Problem[]; progress: ProgressByProblem; active: boolean; reduced: boolean;
  onTopic?: (topic: string) => void;
}) {
  const [title, setTitle] = useState("");
  return <div className="scene-viewport">
    <Canvas frameloop={!active ? "never" : reduced ? "demand" : "always"} dpr={[1, 1.5]}
      camera={{ position: [0, 0, mode === "galaxy" ? 13 : 11], fov: 46 }}
      gl={{ alpha: true, antialias: true }}>
      <Nodes mode={mode} problems={problems} progress={progress} reduced={reduced} onHover={setTitle} onTopic={onTopic} />
      {mode === "galaxy" && !reduced && <OrbitControls enablePan={false} enableZoom={false} />}
    </Canvas>
    {title && <p className="scene-tooltip">{title}</p>}
  </div>;
}
