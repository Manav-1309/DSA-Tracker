"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Color, Object3D, Vector3, type InstancedMesh, type Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { ProgressByProblem } from "@/lib/progress";
import { starColors, type GalaxyTopic } from "./galaxy-topics";

const tau = Math.PI * 2;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));
const origin = new Vector3();
const overviewCamera = new Vector3(0, 0, 42);
const focusOffset = new Vector3(0, 0, 14);
const guideRings = [1.09, 1.72, 2.35].map((radius) =>
  Array.from({ length: 97 }, (_, i) => {
    const angle = i / 96 * tau;
    return new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.8, -0.08);
  }));
const dim = new Color("#8791ca");
const palette = Object.fromEntries(Object.entries(starColors).map(([key, color]) => [key, new Color(color)]));
const centers = [
  [4.5, -0.5], [-2.8, 4.1], [0.7, 3.0], [-1.8, -2.0], [-7.5, 0.4],
  [6.6, 1.4], [-2.4, -4.5], [2.7, -5.0], [4.1, -2.8], [-9.1, -2.8],
  [4.9, 4.5], [8.4, -1.7], [-11.8, 2.2], [12.8, 1.3], [-8.0, -5.2],
  [-2.3, 6.5], [10.6, -4.2],
];

function noise(value: number) {
  const n = Math.sin(value * 78.233 + 19.19) * 43758.5453;
  return n - Math.floor(n);
}

function Dust() {
  const [positions, colors] = useMemo(() => {
    const count = 7300;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const purple = new Color("#7560da");
    const blue = new Color("#2186ae");
    const gold = new Color("#d59056");
    const color = new Color();
    for (let i = 0; i < count; i++) {
      const j = i * 5;
      const radius = 0.32 + Math.pow(noise(j), 0.82) * 17;
      const scatter = (noise(j + 1) + noise(j + 2) - 1) * (0.54 + radius * 0.067);
      const angle = (i % 3) * tau / 3 + radius * 0.43 + scatter;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.46 + scatter * 0.33;
      positions[i * 3 + 2] = (noise(j + 3) - 0.5) * (0.8 + radius * 0.06);
      color.copy(radius < 2.6 ? gold : purple).lerp(blue, radius < 2.6 ? 0.08 : noise(j + 4) * 0.86);
      color.multiplyScalar((0.26 + noise(j + 3) * 0.44) * (1 - radius / 27));
      color.toArray(colors, i * 3);
    }
    return [positions, colors];
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial vertexColors size={0.052} transparent opacity={0.86} depthWrite={false} />
    </points>
  );
}

function Core() {
  return (
    <mesh>
      <planeGeometry args={[11, 11]} />
      <shaderMaterial transparent depthWrite={false}
        vertexShader={`
          varying vec2 point;
          void main() {
            point = (uv - 0.5) * 2.0;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 point;
          void main() {
            float radius = length(point);
            float halo = exp(-radius * 7.5) * (1.0 - smoothstep(0.65, 1.0, radius));
            float core = exp(-radius * 25.0);
            gl_FragColor = vec4(mix(vec3(0.92, 0.49, 0.19), vec3(2.0, 1.78, 1.30), core),
              min(1.0, halo * 0.83 + core * 0.8));
          }
        `} />
    </mesh>
  );
}

type SceneProps = {
  topics: GalaxyTopic[];
  progress: ProgressByProblem;
  topic: string | null;
  selected: string | null;
  onTopic: (topic: string) => void;
  onStar: (id: string) => void;
  reduced: boolean;
  active: boolean;
};

function Galaxy({ topics, progress, topic, selected, onTopic, onStar, reduced, active }: SceneProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const orbit = useRef<OrbitControlsImpl>(null);
  const dust = useRef<Group>(null);
  const clusterLayer = useRef<Group>(null);
  const starsRef = useRef<InstancedMesh>(null);
  const transform = useMemo(() => new Object3D(), []);
  const color = useMemo(() => new Color(), []);
  const cameraGoal = useMemo(() => new Vector3(), []);
  const lastTarget = useRef<string | null>(null);
  const rotationTime = useRef(0);
  const flying = useRef(false);
  const camera = useThree((state) => state.camera);
  const clusters = useMemo(() => topics.map((group, i) => {
    const [x, y] = centers[i] ?? [Math.cos(i * goldenAngle) * 14, Math.sin(i * goldenAngle) * 6];
    return { ...group, center: new Vector3(x, y, (noise(i) - 0.5) * 1.4) };
  }), [topics]);

  const stars = useMemo(() => clusters.flatMap(({ problems, center }, cluster) =>
    problems.map((problem, i) => {
      const seed = cluster * 991 + i * 17;
      const angle = i * goldenAngle + cluster;
      const radius = (0.24 + Math.sqrt(i / problems.length) * 0.94) * (0.63 + noise(seed) * 0.62);
      const compact = new Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.74, (noise(seed + 1) - 0.5) * 0.82);
      const ring = 1 + (i % 3) * 0.63 + noise(seed + 2) * 0.18;
      const spread = center.clone().add(new Vector3(Math.cos(angle) * ring, Math.sin(angle) * ring * 0.80, (noise(seed + 1) - 0.5) * 0.58));
      return { problem, cluster, compact, spread, position: center.clone().add(compact) };
    })), [clusters]);
  const focus = clusters.findIndex((group) => group.name === topic);
  const focusCenter = clusters[focus]?.center ?? origin;
  const focusPoint = (selected && stars.find(({ problem }) => problem.id === selected)?.spread) || focusCenter;
  const targetKey = JSON.stringify([topic, selected]);
  const hoveredStar = focus >= 0 && hover !== null ? stars[hover] : null;
  const hoveredCluster = focus < 0 && hover !== null ? clusters[hover] : null;

  useFrame((_, delta) => {
    const controls = orbit.current;
    const mesh = starsRef.current;
    if (!mesh || !controls) return;
    if (lastTarget.current !== targetKey) {
      lastTarget.current = targetKey;
      flying.current = true;
    }
    const dt = Math.min(delta, 0.05);
    const step = reduced ? 1 : 1 - Math.exp(-dt * 6);
    if (flying.current) {
      cameraGoal.copy(focus >= 0 ? focusOffset : overviewCamera).add(focusPoint);
      camera.position.lerp(cameraGoal, step);
      controls.target.lerp(focusPoint, step);
      if (camera.position.distanceTo(cameraGoal) < 0.03 && controls.target.distanceTo(focusPoint) < 0.03) {
        camera.position.copy(cameraGoal);
        controls.target.copy(focusPoint);
        flying.current = false;
      }
      controls.update();
    } else if (active && !reduced && hover === null && !dragging) {
      if (dust.current) dust.current.rotation.z += dt * 0.028;
      if (clusterLayer.current && focus < 0) {
        rotationTime.current += dt;
        clusterLayer.current.rotation.y = Math.sin(rotationTime.current * 0.28) * 0.075;
      }
    }
    if (clusterLayer.current && (focus >= 0 || reduced)) clusterLayer.current.rotation.y = 0;
    stars.forEach((star, i) => {
      const { problem, cluster, compact, spread, position } = star;
      const solved = Boolean(progress[problem.id]?.solved);
      const focused = cluster === focus;
      const highlighted = focus < 0 && hover === cluster;
      const muted = focus < 0 ? hover !== null && !highlighted : !focused;
      if (focused) transform.position.copy(spread);
      else transform.position.copy(clusters[cluster].center).addScaledVector(compact, highlighted ? 1.48 : 1);
      position.lerp(transform.position, step);
      transform.position.copy(position);
      const emphasized = selected === problem.id || (focused && hover === i);
      const size = (solved ? 0.083 : 0.045) * (focused ? 1.11 : 1) * (emphasized ? 1.65 : 1);
      transform.scale.setScalar(size * (focus >= 0 && muted ? 0.62 : 1));
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      color.copy(palette[problem.difficulty] ?? dim).lerp(dim, solved ? 0 : 0.48)
        .multiplyScalar(muted ? (focus < 0 ? 0.21 : 0.065) : emphasized ? 2.7 : solved ? 2.15 : 0.44);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  function hoverStar(event: ThreeEvent<PointerEvent>) {
    if (event.instanceId === undefined || stars[event.instanceId].cluster !== focus) return;
    event.stopPropagation();
    setHover(event.instanceId);
  }

  return (
    <>
      <group ref={dust}><Dust /></group>
      <Core />
      <group ref={clusterLayer}>
        {focus >= 0 && <group position={focusCenter}>
          {guideRings.map((points, index) => <Line key={index} points={points} color="#818cce"
            lineWidth={0.8} transparent opacity={0.22} depthWrite={false} />)}
        </group>}
        <instancedMesh key={stars.length} ref={starsRef} args={[undefined, undefined, stars.length]} frustumCulled={false}
          onPointerMove={focus >= 0 ? hoverStar : undefined}
          onPointerOut={focus >= 0 ? () => setHover(null) : undefined}
          onClick={focus >= 0 ? (event) => {
            if (event.delta > 5 || event.instanceId === undefined || stars[event.instanceId].cluster !== focus) return;
            event.stopPropagation();
            setHover(null);
            onStar(stars[event.instanceId].problem.id);
          } : undefined}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        {focus < 0 && clusters.map(({ name, center, problems }, index) => (
          <group key={name} position={center}>
            <mesh onPointerOver={(event) => { event.stopPropagation(); setHover(index); }}
              onPointerOut={() => setHover(null)}
              onClick={(event) => {
                if (event.delta > 5) return;
                event.stopPropagation();
                setHover(null);
                onTopic(name);
              }}>
              <sphereGeometry args={[1.14, 10, 8]} />
              <meshBasicMaterial colorWrite={false} depthWrite={false} transparent opacity={0} />
            </mesh>
            {index < 7 && hover !== index && <Html position={[0, -1.13, 0]} center style={{ pointerEvents: "none" }}>
              <span className="galaxy-cluster-label" data-dim={hover !== null}>{name}</span>
            </Html>}
            {hoveredCluster === clusters[index] && <Html position={[0, 1.28, 0]} center style={{ pointerEvents: "none" }}>
              <span className="galaxy-tooltip"><strong>{name}</strong><span>{problems.filter(({ id }) => progress[id]?.solved).length} / {problems.length} solved</span></span>
            </Html>}
          </group>
        ))}
        {hoveredStar?.cluster === focus && hoveredStar && <Html position={hoveredStar.spread} center style={{ pointerEvents: "none" }}>
          <span className="galaxy-tooltip galaxy-star-tooltip">
            <strong>{hoveredStar.problem.title}</strong>
            <span data-level={hoveredStar.problem.difficulty}>{hoveredStar.problem.difficulty} · {progress[hoveredStar.problem.id]?.solved ? "Solved" : "Unsolved"}</span>
          </span>
        </Html>}
      </group>
      <OrbitControls ref={orbit} makeDefault enablePan={false} enableDamping={!reduced}
        minDistance={focus >= 0 ? 5.5 : 21} maxDistance={59}
        minPolarAngle={0.62} maxPolarAngle={2.52} rotateSpeed={0.57} zoomSpeed={0.7}
        onStart={() => { setDragging(true); setHover(null); }}
        onEnd={() => setDragging(false)} />
      <EffectComposer multisampling={0}>
        <Bloom intensity={1.55} luminanceThreshold={0.38} luminanceSmoothing={0.35} mipmapBlur />
      </EffectComposer>
    </>
  );
}

export default function GalaxyScene(props: SceneProps) {
  return (
    <div className="galaxy-canvas">
    <Canvas aria-label="Interactive 3D progress galaxy" camera={{ position: [0, 0, 42], fov: 37, near: 0.1, far: 130 }}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }} dpr={[1, 1.35]}
      frameloop={props.active && !props.reduced ? "always" : "demand"}>
      <Galaxy {...props} />
    </Canvas>
    </div>
  );
}
