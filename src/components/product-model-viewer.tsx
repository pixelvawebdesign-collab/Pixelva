"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls, RoundedBox } from "@react-three/drei";
import { Suspense } from "react";

export type DeviceKind = "smartphone" | "tablet" | "watch" | "audio" | "charger" | "keyboard" | "stylus" | "accessory";
type DeviceProps = { kind: DeviceKind; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number };

function Screen({ width, height }: { width: number; height: number }) {
  return <group>
    <RoundedBox args={[width, height, 0.018]} radius={0.075} smoothness={5} position={[0, 0, 0.072]}><meshPhysicalMaterial color="#18243b" roughness={0.13} metalness={0.22} clearcoat={1} clearcoatRoughness={0.08} /></RoundedBox>
    <mesh position={[-width * 0.12, height * 0.17, 0.084]}><planeGeometry args={[width * 0.58, height * 0.25]} /><meshBasicMaterial color="#9d8aff" transparent opacity={0.3} /></mesh>
    <mesh position={[width * 0.15, -height * 0.18, 0.084]}><planeGeometry args={[width * 0.74, height * 0.16]} /><meshBasicMaterial color="#5bd8d0" transparent opacity={0.2} /></mesh>
  </group>;
}
function Phone() {
  return <group rotation={[0.06, -0.22, 0.02]}>
    <RoundedBox args={[0.96, 1.88, 0.14]} radius={0.14} smoothness={7}><meshPhysicalMaterial color="#b9bfd0" metalness={0.88} roughness={0.2} /></RoundedBox>
    <Screen width={0.86} height={1.76} />
    <RoundedBox args={[0.2, 0.045, 0.012]} radius={0.02} smoothness={4} position={[0, 0.79, 0.09]}><meshBasicMaterial color="#080b13" /></RoundedBox>
    <group position={[-0.27, 0.68, -0.078]}>{[0, 1, 2].map((n) => <mesh key={n} position={[(n % 2) * 0.14, -Math.floor(n / 2) * 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.052, 0.052, 0.018, 24]} /><meshStandardMaterial color="#111827" metalness={0.7} roughness={0.2} /></mesh>)}</group>
  </group>;
}
function Tablet() {
  return <group rotation={[0.05, -0.24, 0.03]}>
    <RoundedBox args={[1.92, 1.34, 0.12]} radius={0.13} smoothness={7}><meshPhysicalMaterial color="#b6bdcc" metalness={0.85} roughness={0.22} /></RoundedBox>
    <Screen width={1.78} height={1.2} />
    <mesh position={[0.82, 0.53, 0.08]}><circleGeometry args={[0.035, 24]} /><meshStandardMaterial color="#080b12" /></mesh>
  </group>;
}
function Watch() {
  return <group rotation={[0.08, -0.25, 0.04]}>
    <RoundedBox args={[0.55, 0.76, 0.16]} radius={0.12} smoothness={6} position={[0, 0.88, 0]}><meshStandardMaterial color="#777f91" metalness={0.65} roughness={0.32} /></RoundedBox>
    <RoundedBox args={[0.55, 0.76, 0.16]} radius={0.12} smoothness={6} position={[0, -0.88, 0]}><meshStandardMaterial color="#777f91" metalness={0.65} roughness={0.32} /></RoundedBox>
    <RoundedBox args={[1.02, 1.08, 0.26]} radius={0.22} smoothness={8}><meshPhysicalMaterial color="#aeb6c8" metalness={0.9} roughness={0.18} /></RoundedBox>
    <RoundedBox args={[0.88, 0.94, 0.025]} radius={0.18} smoothness={8} position={[0, 0, 0.145]}><meshPhysicalMaterial color="#17233b" roughness={0.1} clearcoat={1} /></RoundedBox>
    <mesh position={[0, 0, 0.163]}><torusGeometry args={[0.28, 0.018, 8, 48]} /><meshStandardMaterial color="#a995ff" emissive="#6f58ce" emissiveIntensity={0.25} /></mesh>
    <mesh position={[0, 0, 0.166]}><circleGeometry args={[0.035, 24]} /><meshBasicMaterial color="#f0edff" /></mesh>
  </group>;
}
function Audio() {
  return <group rotation={[0.08, -0.2, 0]}>
    <RoundedBox args={[1.35, 0.9, 0.48]} radius={0.22} smoothness={8} position={[0, -0.3, 0]}><meshPhysicalMaterial color="#c4c7d4" metalness={0.45} roughness={0.22} /></RoundedBox>
    <RoundedBox args={[1.15, 0.7, 0.06]} radius={0.18} smoothness={8} position={[0, -0.25, 0.25]}><meshStandardMaterial color="#20263a" roughness={0.25} /></RoundedBox>
    {[-0.36, 0.36].map((x) => <group key={x} position={[x, 0.48, 0.02]}><mesh><sphereGeometry args={[0.16, 24, 24]} /><meshPhysicalMaterial color="#e0e0ea" metalness={0.25} roughness={0.18} /></mesh><mesh position={[0, -0.22, 0]}><cylinderGeometry args={[0.055, 0.07, 0.3, 18]} /><meshStandardMaterial color="#d5d6e0" metalness={0.3} roughness={0.2} /></mesh></group>)}
  </group>;
}
function Charger() {
  return <group rotation={[0.1, -0.25, 0.08]}>
    <RoundedBox args={[1.08, 1.18, 0.72]} radius={0.2} smoothness={8}><meshPhysicalMaterial color="#c1c7d5" metalness={0.45} roughness={0.25} /></RoundedBox>
    <mesh position={[0, 0, 0.37]}><torusGeometry args={[0.32, 0.018, 8, 48]} /><meshStandardMaterial color="#a995ff" emissive="#7054d8" emissiveIntensity={0.3} /></mesh>
    {[-0.24, 0.24].map((x) => <mesh key={x} position={[x, 0.7, -0.06]}><cylinderGeometry args={[0.045, 0.045, 0.36, 12]} /><meshStandardMaterial color="#bfc6d4" metalness={0.9} roughness={0.2} /></mesh>)}
  </group>;
}
function Keyboard() {
  return <group rotation={[0.12, -0.2, 0.04]}>
    <RoundedBox args={[2.05, 1.18, 0.12]} radius={0.13} smoothness={7}><meshStandardMaterial color="#858da2" metalness={0.65} roughness={0.28} /></RoundedBox>
    {Array.from({ length: 28 }, (_, i) => <RoundedBox key={i} args={[0.12, 0.12, 0.045]} radius={0.025} smoothness={3} position={[-0.82 + (i % 7) * 0.27, 0.34 - Math.floor(i / 7) * 0.23, 0.085]}><meshStandardMaterial color={i % 5 === 0 ? "#9e8ae9" : "#242a3a"} roughness={0.38} /></RoundedBox>)}
    <RoundedBox args={[0.7, 0.1, 0.045]} radius={0.025} smoothness={3} position={[0, -0.49, 0.085]}><meshStandardMaterial color="#30364a" /></RoundedBox>
  </group>;
}
function Stylus() {
  return <group rotation={[0.08, 0.1, -0.28]}><mesh><cylinderGeometry args={[0.055, 0.018, 1.95, 20]} /><meshPhysicalMaterial color="#c8ccd8" metalness={0.85} roughness={0.2} /></mesh><mesh position={[0, 0.99, 0]}><coneGeometry args={[0.055, 0.16, 20]} /><meshStandardMaterial color="#e4e6ed" metalness={0.4} roughness={0.25} /></mesh></group>;
}
function Accessory() {
  return <group rotation={[0.08, -0.24, 0.03]}>
    <RoundedBox args={[1.35, 1.55, 0.28]} radius={0.18} smoothness={8}><meshPhysicalMaterial color="#b8c0d0" metalness={0.58} roughness={0.26} /></RoundedBox>
    <mesh position={[0, 0, 0.15]}><torusGeometry args={[0.32, 0.018, 8, 48]} /><meshStandardMaterial color="#a995ff" emissive="#7054d8" emissiveIntensity={0.3} /></mesh>
    <mesh position={[0.42, 0.57, 0.15]}><circleGeometry args={[0.035, 20]} /><meshBasicMaterial color="#5bd8d0" /></mesh>
  </group>;
}
export function DeviceModel({ kind, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }: DeviceProps) {
  let model;
  switch (kind) {
    case "smartphone": model = <Phone />; break;
    case "tablet": model = <Tablet />; break;
    case "watch": model = <Watch />; break;
    case "audio": model = <Audio />; break;
    case "charger": model = <Charger />; break;
    case "keyboard": model = <Keyboard />; break;
    case "stylus": model = <Stylus />; break;
    default: model = <Accessory />;
  }
  return <Float speed={1.2} rotationIntensity={0.07} floatIntensity={0.12}><group position={position} rotation={rotation} scale={scale}>{model}</group></Float>;
}
export default function ProductModelViewer({ kind }: { kind: DeviceKind }) {
  return <div className="product-model-canvas">
    <Canvas camera={{ position: [0, 0, 4.1], fov: 36 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.9} /><directionalLight position={[4, 5, 6]} intensity={2.3} />
      <pointLight position={[-3, 1, 2]} intensity={16} color="#9276ff" /><pointLight position={[3, -2, -2]} intensity={9} color="#55d5cd" />
      <Suspense fallback={null}><DeviceModel kind={kind} scale={1.05} /><ContactShadows position={[0, -1.35, 0]} opacity={0.32} scale={3.8} blur={2.5} far={3} /></Suspense>
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.7} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI * 0.66} />
    </Canvas>
  </div>;
}
