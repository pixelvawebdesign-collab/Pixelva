"use client";

import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls, RoundedBox, Sparkles, Stars } from "@react-three/drei";
import { useEffect, useState } from "react";

function OrbitalCore({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Float speed={0.65} rotationIntensity={reducedMotion ? 0 : 0.12} floatIntensity={reducedMotion ? 0 : 0.16}>
      <group>
        <mesh>
          <icosahedronGeometry args={[0.78, 1]} />
          <meshPhysicalMaterial
            color="#8f80e8"
            metalness={0.74}
            roughness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.14}
            emissive="#352a70"
            emissiveIntensity={0.18}
          />
        </mesh>
        <mesh scale={1.04}>
          <icosahedronGeometry args={[0.78, 1]} />
          <meshBasicMaterial color="#a99bff" wireframe transparent opacity={0.2} />
        </mesh>
        <mesh rotation={[0.62, 0.18, 0.28]}>
          <torusGeometry args={[1.18, 0.024, 10, 112]} />
          <meshStandardMaterial color="#9b8cff" metalness={0.7} roughness={0.22} emissive="#6958c2" emissiveIntensity={0.18} />
        </mesh>
        <mesh rotation={[1.18, 0.72, -0.5]}>
          <torusGeometry args={[1.43, 0.012, 8, 112]} />
          <meshStandardMaterial color="#64d6cf" metalness={0.55} roughness={0.28} emissive="#2aa9a5" emissiveIntensity={0.12} />
        </mesh>
        <mesh rotation={[0.1, 0.8, 1.08]}>
          <torusGeometry args={[1.65, 0.009, 8, 112]} />
          <meshStandardMaterial color="#d3cbff" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0.02, 0.02, 0]}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshBasicMaterial color="#d9d4ff" transparent opacity={0.16} />
        </mesh>
      </group>
    </Float>
  );
}

function OrbitingComponents({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <group>
      <Float speed={0.8} rotationIntensity={reducedMotion ? 0 : 0.18} floatIntensity={reducedMotion ? 0 : 0.1}>
        <group position={[1.78, 0.82, 0.18]} rotation={[0.2, 0.42, 0.55]}>
          <RoundedBox args={[0.52, 0.42, 0.11]} radius={0.08} smoothness={5}>
            <meshPhysicalMaterial color="#c5c2d7" metalness={0.82} roughness={0.25} clearcoat={0.7} />
          </RoundedBox>
          <mesh position={[0, 0, 0.062]}>
            <boxGeometry args={[0.19, 0.14, 0.012]} />
            <meshBasicMaterial color="#3a315e" />
          </mesh>
          {[-0.17, 0.17].map((x) => (
            <mesh key={x} position={[x, 0.255, 0]}>
              <boxGeometry args={[0.035, 0.12, 0.03]} />
              <meshStandardMaterial color="#7f75aa" metalness={0.7} />
            </mesh>
          ))}
        </group>
      </Float>
      <Float speed={0.55} rotationIntensity={reducedMotion ? 0 : 0.22} floatIntensity={reducedMotion ? 0 : 0.14}>
        <group position={[-1.88, -0.48, 0.1]} rotation={[0.35, -0.4, -0.7]}>
          <mesh>
            <octahedronGeometry args={[0.32, 0]} />
            <meshPhysicalMaterial color="#6ed4ce" metalness={0.55} roughness={0.2} clearcoat={1} emissive="#237e7c" emissiveIntensity={0.2} />
          </mesh>
          <mesh scale={1.24}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshBasicMaterial color="#9cebe5" wireframe transparent opacity={0.42} />
          </mesh>
        </group>
      </Float>
      <Float speed={0.7} rotationIntensity={reducedMotion ? 0 : 0.12} floatIntensity={reducedMotion ? 0 : 0.12}>
        <group position={[0.32, -1.62, 0.48]} rotation={[0.24, 0.3, 0.4]}>
          <RoundedBox args={[0.55, 0.24, 0.18]} radius={0.06} smoothness={4}>
            <meshStandardMaterial color="#a29abf" metalness={0.75} roughness={0.24} />
          </RoundedBox>
          <mesh position={[0, 0, 0.095]}>
            <boxGeometry args={[0.28, 0.04, 0.012]} />
            <meshBasicMaterial color="#55cfc6" />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

function Scene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <ambientLight intensity={0.72} />
      <directionalLight position={[4, 5, 6]} intensity={1.8} />
      <pointLight position={[-3, 1.5, 2]} intensity={6} color="#8c75e8" distance={7} />
      <pointLight position={[2, -2, -2]} intensity={4} color="#4fc9c3" distance={6} />
      <Stars radius={8} depth={4} count={110} factor={1.35} saturation={0.35} fade speed={reducedMotion ? 0 : 0.18} />
      <Sparkles count={22} scale={4.6} size={1.8} speed={reducedMotion ? 0 : 0.12} opacity={0.48} color="#bdb2ff" />
      <OrbitalCore reducedMotion={reducedMotion} />
      <OrbitingComponents reducedMotion={reducedMotion} />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.075}
        enablePan={false}
        enableZoom={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.34}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.72}
        rotateSpeed={0.7}
      />
    </>
  );
}

export default function HeroScene({ isFa = true }: { isFa?: boolean }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div className="hero-3d-scene" aria-label={isFa ? "صحنه سه‌بعدی مفهومی فناوری؛ برای چرخاندن بکشید" : "Interactive conceptual technology scene; drag to rotate"}>
      <div className="hero-3d-canvas" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 5.5], fov: 38 }}
          dpr={[1, 1.25]}
          gl={{ alpha: true, antialias: false, powerPreference: "low-power", stencil: false }}
        >
          <Scene reducedMotion={reducedMotion} />
        </Canvas>
      </div>
      <div className="hero-3d-caption">
        <span className="hero-3d-caption-dot" />
        <span>{isFa ? "هسته فناوری شناور" : "FLOATING TECHNOLOGY CORE"}</span>
      </div>
      <p className="hero-3d-hint">{isFa ? "برای چرخاندن صحنه، لمس کن و بکش" : "Touch and drag to rotate"}</p>
    </div>
  );
}
