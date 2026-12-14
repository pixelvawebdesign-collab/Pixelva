"use client";

import { Canvas } from "@react-three/fiber";
import { Float, MeshDistortMaterial, OrbitControls, Sparkles } from "@react-three/drei";

function Orb() {
  return (
    <Float speed={1.35} rotationIntensity={0.45} floatIntensity={0.8}>
      <mesh rotation={[0.35, 0.2, 0]}>
        <icosahedronGeometry args={[1.42, 5]} />
        <MeshDistortMaterial
          color="#9b7cff"
          roughness={0.16}
          metalness={0.72}
          distort={0.34}
          speed={2.2}
        />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <div className="hero-scene" aria-label="مدل سه‌بعدی انتزاعی">
      <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={[1, 1.6]}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 5, 5]} intensity={2.4} color="#ffffff" />
        <pointLight position={[-4, -2, 1]} intensity={18} color="#6e52ff" />
        <pointLight position={[3, 1, -3]} intensity={12} color="#32d9d0" />
        <Orb />
        <Sparkles count={70} scale={5.5} size={2.1} speed={0.35} color="#b9a8ff" />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.45} />
      </Canvas>
    </div>
  );
}
