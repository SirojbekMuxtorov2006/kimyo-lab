"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { Bond } from "@/components/chemistry/molecule-canvas";
import { atomAppearance, molecules, type MoleculeId } from "@/data/molecules";

// Placed around the edges so the laptop screen in the middle stays visible.
const placements: { id: MoleculeId; position: [number, number, number]; scale: number; speed: number }[] = [
  { id: "water", position: [-2.75, 1.95, 0.4], scale: 0.62, speed: 1.4 },
  { id: "co2", position: [2.3, 2.15, -0.6], scale: 0.5, speed: 1.1 },
  { id: "methane", position: [2.4, -1.95, 0.6], scale: 0.55, speed: 1.6 },
  { id: "ammonia", position: [-2.8, -1.9, 0.2], scale: 0.55, speed: 1.25 },
];

function Molecule({ id, spin }: { id: MoleculeId; spin: number }) {
  const ref = React.useRef<THREE.Group>(null);
  const definition = molecules[id];

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * spin;
  });

  return (
    <group ref={ref}>
      {definition.bonds.map((bond, index) => (
        <Bond
          key={index}
          start={definition.atoms[bond.a].position}
          end={definition.atoms[bond.b].position}
          order={bond.order}
        />
      ))}
      {definition.atoms.map((atom, index) => (
        <mesh key={index} position={atom.position}>
          <sphereGeometry args={[atomAppearance[atom.element].radius * 0.72, 32, 32]} />
          <meshPhysicalMaterial
            color={atomAppearance[atom.element].color}
            roughness={0.22}
            clearcoat={0.7}
            clearcoatRoughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Bohr-style atom: a glowing nucleus with three tilted orbits and moving electrons. */
function OrbitingAtom({ position }: { position: [number, number, number] }) {
  const electrons = React.useRef<THREE.Mesh[]>([]);
  const tilts = React.useMemo(() => [0, Math.PI / 3, -Math.PI / 3], []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    electrons.current.forEach((electron, i) => {
      if (!electron) return;
      const angle = t * (1.4 + i * 0.35) + i * 2;
      electron.position.set(Math.cos(angle) * 0.95, Math.sin(angle) * 0.38, 0);
    });
  });

  return (
    <group position={position} scale={0.75}>
      <mesh>
        <sphereGeometry args={[0.22, 32, 32]} />
        <meshStandardMaterial color="#7C3AED" emissive="#7C3AED" emissiveIntensity={0.6} />
      </mesh>
      {tilts.map((tilt, i) => (
        <group key={i} rotation={[0, 0, tilt]}>
          <mesh scale={[1, 0.4, 1]}>
            <torusGeometry args={[0.95, 0.012, 8, 96]} />
            <meshBasicMaterial color="#60a5fa" transparent opacity={0.55} />
          </mesh>
          <mesh ref={(el) => void (el && (electrons.current[i] = el))}>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Tilts the whole scene a little toward the pointer for a parallax feel. */
function Parallax({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<THREE.Group>(null);
  useFrame(({ pointer }) => {
    if (!ref.current) return;
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, pointer.x * 0.18, 0.05);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -pointer.y * 0.12, 0.05);
  });
  return <group ref={ref}>{children}</group>;
}

export function Hero3DScene({ animate = true }: { animate?: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 40 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      frameloop={animate ? "always" : "demand"}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 6]} intensity={1.2} />
      <pointLight position={[-5, -3, 4]} intensity={0.6} color="#60a5fa" />
      <Parallax>
        {placements.map((p) => (
          <Float key={p.id} speed={animate ? p.speed : 0} rotationIntensity={0.4} floatIntensity={0.8}>
            <group position={p.position} scale={p.scale}>
              <Molecule id={p.id} spin={animate ? 0.35 : 0} />
            </group>
          </Float>
        ))}
        <OrbitingAtom position={[0.2, 2.75, -1]} />
      </Parallax>
    </Canvas>
  );
}
