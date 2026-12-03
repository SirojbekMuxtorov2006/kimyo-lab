"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Trail } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";

const LIQUID_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;
    float wave = sin(pos.x * 3.4 + uTime * 2.1) * cos(pos.y * 3.1 + uTime * 1.7) * 0.08;
    pos += normal * wave;
    vPosition = pos;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LIQUID_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vec3 violet = vec3(0.486, 0.361, 1.0);
    vec3 cyan = vec3(0.133, 0.827, 0.933);
    vec3 pink = vec3(0.957, 0.447, 0.714);

    float mix1 = 0.5 + 0.5 * sin(uTime * 0.9 + vPosition.y * 2.2);
    float mix2 = 0.5 + 0.5 * cos(uTime * 0.7 + vPosition.x * 2.0);
    vec3 base = mix(mix(violet, cyan, mix1), pink, mix2 * 0.45);

    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.3);
    vec3 color = base + fresnel * vec3(0.42, 0.85, 1.0);

    gl_FragColor = vec4(color, 0.94);
  }
`;

function LiquidNucleus() {
  const matRef = React.useRef<THREE.ShaderMaterial>(null);
  const uniforms = React.useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
      <mesh>
        <icosahedronGeometry args={[0.92, 32]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={LIQUID_VERTEX_SHADER}
          fragmentShader={LIQUID_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
        />
      </mesh>
    </Float>
  );
}

function OrbitingElectron({
  radius,
  speed,
  tilt,
  color,
  withTrail,
}: {
  radius: number;
  speed: number;
  tilt: [number, number, number];
  color: string;
  withTrail: boolean;
}) {
  const ref = React.useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(Math.cos(t) * radius, Math.sin(t) * radius * 0.35, Math.sin(t) * radius);
  });

  const electronMesh = (
    <mesh ref={ref}>
      <sphereGeometry args={[0.09, 16, 16]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );

  return (
    <group rotation={tilt}>
      {withTrail ? (
        <Trail width={0.45} length={6} color={color} attenuation={(w) => w * w}>
          {electronMesh}
        </Trail>
      ) : (
        electronMesh
      )}
    </group>
  );
}

export interface AtomStage3DInnerProps {
  dpr: 1 | [number, number];
  postprocessingEnabled: boolean;
  liteMode: boolean;
  paused: boolean;
}

export default function AtomStage3DInner({
  dpr,
  postprocessingEnabled,
  liteMode,
  paused,
}: AtomStage3DInnerProps) {
  const aberrationOffset = React.useMemo(() => new THREE.Vector2(0.0008, 0.0008), []);

  return (
    <Canvas
      dpr={dpr}
      frameloop={paused ? "never" : "always"}
      camera={{ position: [0, 0.4, 4.2], fov: 44 }}
      gl={{ antialias: !liteMode, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.7} />
      <pointLight position={[3, 3, 3]} intensity={2.2} color="#7C5CFF" />
      <pointLight position={[-3, -2, 2]} intensity={1.8} color="#22D3EE" />

      <LiquidNucleus />

      <OrbitingElectron radius={1.65} speed={1.5} tilt={[0.4, 0.2, 0.3]} color="#22D3EE" withTrail={!liteMode} />
      <OrbitingElectron radius={1.85} speed={-1.2} tilt={[-0.5, 0.6, -0.2]} color="#7C5CFF" withTrail={!liteMode} />
      <OrbitingElectron radius={2.05} speed={1.05} tilt={[0.8, -0.3, 0.5]} color="#F472B6" withTrail={!liteMode} />

      <OrbitControls enableZoom={false} enablePan={false} autoRotate={!paused} autoRotateSpeed={0.8} />

      {postprocessingEnabled ? (
        <EffectComposer>
          <Bloom intensity={1.15} luminanceThreshold={0.22} mipmapBlur />
          <ChromaticAberration offset={aberrationOffset} radialModulation={false} modulationOffset={0} />
        </EffectComposer>
      ) : null}
    </Canvas>
  );
}
