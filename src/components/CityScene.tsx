import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type * as THREE from "three";

export type Mode = "now" | "after";

// Deterministic pseudo-random so layout is stable.
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const GRID = 4; // 4x4 blocks
const BLOCK = 6;
const OFFSET = ((GRID - 1) * BLOCK) / 2;

type Block = { x: number; z: number; kind: "tower" | "office" | "uni" | "lot"; h: number };

function useBlocks(): Block[] {
  return useMemo(() => {
    const out: Block[] = [];
    for (let i = 0; i < GRID; i++)
      for (let j = 0; j < GRID; j++) {
        const s = i * GRID + j;
        const r = rand(s);
        const kind = r < 0.25 ? "lot" : r < 0.4 ? "uni" : r < 0.7 ? "office" : "tower";
        out.push({ x: i * BLOCK - OFFSET, z: j * BLOCK - OFFSET, kind, h: kind === "tower" ? 6 + rand(s + 3) * 6 : kind === "uni" ? 2.2 : 3 + rand(s + 5) * 2 });
      }
    return out;
  }, []);
}

/** Group that animates scale between 0 and 1 based on `show`. */
function Grow({ show, children, position, delay = 0 }: { show: boolean; children: React.ReactNode; position?: [number, number, number]; delay?: number }) {
  const ref = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, d) => {
    const dt = Math.min(d, 0.05);
    t.current += (show ? 1 : -1) * dt * 1.5;
    t.current = Math.max(-delay, Math.min(1, t.current));
    const s = Math.max(0.0001, Math.min(1, t.current));
    ref.current?.scale.setScalar(1 - Math.pow(1 - s, 3));
  });
  return <group ref={ref} position={position ?? [0, 0, 0]} scale={0.0001}>{children}</group>;
}

function Tree({ position, size = 1, color = "#3f7d3a" }: { position: [number, number, number]; size?: number; color?: string }) {
  return (
    <group position={position} scale={size}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 0.8, 6]} />
        <meshStandardMaterial color="#6b4a2b" />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <icosahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color={color} flatShading />
      </mesh>
    </group>
  );
}

function Car({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={[0.5, 0.3, 0.9]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

const CAR_COLORS = ["#c0392b", "#2c3e50", "#ecf0f1", "#2980b9", "#7f8c8d"];
const LEAF = ["#3f7d3a", "#4f8f3a", "#2f6b3f", "#5c9a45"];

function BlockView({ b, idx, after }: { b: Block; idx: number; after: boolean }) {
  const ground = (
    <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[BLOCK - 1, BLOCK - 1]} />
      <meshStandardMaterial color={after ? "#7fb069" : b.kind === "lot" ? "#4a4a4a" : "#9a9a92"} />
    </mesh>
  );

  if (b.kind === "lot") {
    const spots: [number, number][] = [];
    for (let a = -1.8; a <= 1.8; a += 0.9) for (const c of [-1.2, 1.2]) spots.push([a, c]);
    return (
      <group position={[b.x, 0, b.z]}>
        {ground}
        {!after && spots.map(([a, c], k) => rand(idx * 50 + k) > 0.25 && <Car key={k} position={[a, 0.17, c]} color={CAR_COLORS[k % 5]!} />)}
        {/* Underground garage ramp */}
        <Grow show={after}>
          <mesh position={[-2, 0.05, -2]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[0.9, 1.4]} />
            <meshStandardMaterial color="#222" />
          </mesh>
          {spots.map(([a, c], k) => <Tree key={k} position={[a, 0, c]} size={0.9 + rand(k + idx) * 0.4} color={LEAF[k % 4]!} />)}
          <mesh position={[0.8, 0.05, 0]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.6, 20]} />
            <meshStandardMaterial color="#5aa9d6" />
          </mesh>
        </Grow>
      </group>
    );
  }

  const w = b.kind === "uni" ? 4 : b.kind === "tower" ? 2.2 : 3;
  const d = b.kind === "uni" ? 2.4 : b.kind === "tower" ? 2.2 : 3;
  const color = b.kind === "uni" ? "#b5835a" : b.kind === "tower" ? "#8fa3b5" : "#c8c3b8";
  const perimeter: [number, number, number][] = [];
  for (let k = -2; k <= 2; k++) perimeter.push([k * 1.1, 0, 2.3], [k * 1.1, 0, -2.3]);
  perimeter.push([2.3, 0, 0], [-2.3, 0, 0]);

  return (
    <group position={[b.x, 0, b.z]}>
      {ground}
      <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, b.h, d]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* "Now": one lonely tree on some blocks */}
      {!after && rand(idx + 11) > 0.6 && <Tree position={[2, 0, 2]} size={0.7} />}
      <Grow show={after} delay={rand(idx) * 0.6}>
        {/* Green roof */}
        <mesh position={[0, b.h + 0.06, 0]}>
          <boxGeometry args={[w * 0.95, 0.12, d * 0.95]} />
          <meshStandardMaterial color="#5c9a45" />
        </mesh>
        {[[-w / 4, -d / 4], [w / 4, d / 4]].map(([a, c], k) => (
          <Tree key={k} position={[a!, b.h + 0.1, c!]} size={0.5} />
        ))}
        {/* Green wall */}
        <mesh position={[0, b.h / 2, d / 2 + 0.03]}>
          <planeGeometry args={[w * 0.8, b.h * 0.85]} />
          <meshStandardMaterial color="#3f7d3a" transparent opacity={0.85} />
        </mesh>
        {/* Indoor plants visible in windows (offices & universities) */}
        {Array.from({ length: Math.floor(b.h / 1.2) }).map((_, k) => (
          <mesh key={k} position={[w / 2 + 0.03, 0.8 + k * 1.2, 0]} rotation-y={Math.PI / 2}>
            <planeGeometry args={[d * 0.7, 0.35]} />
            <meshStandardMaterial color="#6fbf4f" emissive="#2f6b3f" emissiveIntensity={0.3} />
          </mesh>
        ))}
        {perimeter.map((p, k) => <Tree key={k} position={p} size={0.75 + rand(idx * 7 + k) * 0.4} color={LEAF[k % 4]!} />)}
      </Grow>
    </group>
  );
}

function City({ mode }: { mode: Mode }) {
  const blocks = useBlocks();
  const after = mode === "after";
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[GRID * BLOCK + 6, GRID * BLOCK + 6]} />
        <meshStandardMaterial color="#3a3a3a" />
      </mesh>
      {blocks.map((b, i) => <BlockView key={i} b={b} idx={i} after={after} />)}
    </>
  );
}

export default function CityScene({ mode }: { mode: Mode }) {
  return (
    <Canvas shadows camera={{ position: [22, 18, 22], fov: 40 }} onCreated={(s) => s.gl.domElement.parentElement?.setAttribute("data-scene-ready", "")}>
      <color attach="background" args={[mode === "after" ? "#cfe8d8" : "#e8d6c0"]} />
      <hemisphereLight args={["#fff8e7", "#5b6b4a", 0.8]} />
      <directionalLight position={[15, 25, 10]} intensity={mode === "after" ? 1.6 : 2.2} color={mode === "after" ? "#fffbe8" : "#ffd9a8"} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
      <City mode={mode} />
      <OrbitControls autoRotate autoRotateSpeed={0.6} enablePan={false} minDistance={15} maxDistance={50} maxPolarAngle={Math.PI / 2.3} />
    </Canvas>
  );
}
