import { ContactShadows, Float, Sparkles } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type * as THREE from "three";
import { disposeMaterials, Earring, GoldAccents, makeMaterials, Pendant, Ring, SceneCanvas, usePointerRef, useTeardrop } from "./pieces";

/**
 * Decorative homepage composition: artistic resin pieces (pendant, earrings, ring) with gold accents.
 * These are stylised impressions, not models of specific STEILZA products.
 */

// Feel constants
const POINTER_FOLLOW = 2.4; // how quickly the composition eases toward the pointer
const TILT_Y = 0.26; // max yaw (rad) from horizontal pointer
const TILT_X = 0.12; // max pitch (rad) from vertical pointer
const CAMERA_SHIFT = 0.35; // camera parallax distance

function Composition() {
  const m = useMemo(makeMaterials, []);
  const tear = useTeardrop();
  const rig = useRef<THREE.Group>(null);
  const pointer = usePointerRef();
  const { viewport, camera } = useThree();

  useEffect(() => () => disposeMaterials(m), [m]);

  // Sit the composition in the right-hand part of the frame, scaled to fit.
  const wide = viewport.aspect > 1.25;
  const x = wide ? viewport.width * 0.2 : 0;
  const scale = Math.min(1, viewport.height / 4.9, (viewport.width * (wide ? 0.58 : 0.9)) / 5.6);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-POINTER_FOLLOW * dt);
    const g = rig.current;
    if (g) {
      g.rotation.y += (pointer.current.x * TILT_Y - g.rotation.y) * k;
      g.rotation.x += (pointer.current.y * TILT_X - g.rotation.x) * k;
    }
    camera.position.x += (pointer.current.x * CAMERA_SHIFT - camera.position.x) * k;
    camera.position.y += (0.9 - pointer.current.y * CAMERA_SHIFT * 0.5 - camera.position.y) * k;
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <mesh material={m.backdrop} position={[x, 0.2, -5]}>
        <planeGeometry args={[44, 16]} />
      </mesh>
      <group position={[x, 0.05, 0]} scale={scale}>
        <group ref={rig}>
          <Float speed={1.1} rotationIntensity={0.35} floatIntensity={0.5}>
            <group position={[-0.15, 0.15, 0]} rotation={[0.05, -0.35, 0.08]}>
              <Pendant m={m} resin={m.clear} flower={m.meadow} />
            </group>
          </Float>
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.7}>
            <group position={[1.55, 0.35, -0.5]} rotation={[0, 0.5, -0.12]} scale={0.6}>
              <Earring m={m} geo={tear} resin={m.rose} />
            </group>
            <group position={[2.1, 0.05, -1.0]} rotation={[0, 0.9, 0.1]} scale={0.6}>
              <Earring m={m} geo={tear} resin={m.rose} />
            </group>
          </Float>
          <Float speed={1.3} rotationIntensity={0.6} floatIntensity={0.6}>
            <group position={[-1.55, -1.0, 0.7]} rotation={[0.55, 0.4, -0.35]} scale={0.95}>
              <Ring m={m} />
            </group>
          </Float>
          <Float speed={1.7} rotationIntensity={0.5} floatIntensity={0.8}>
            <group position={[1.35, -1.25, 0.2]} rotation={[0.2, -0.6, 0.3]} scale={0.42}>
              <Pendant m={m} resin={m.ocean} flower={m.blossom} />
            </group>
          </Float>
          <GoldAccents m={m} />
          <Sparkles count={40} scale={[7, 4.5, 3]} position={[0, 0.2, -1.5]} size={2.2} speed={0.25} opacity={0.75} color="#E2CEAA" />
          <Sparkles count={14} scale={[7, 4.5, 1]} position={[0, 0, 2.2]} size={6} speed={0.18} opacity={0.35} color="#C6A66B" />
        </group>
        <ContactShadows position={[0, -2.15, 0]} scale={9} blur={2.8} far={4.5} opacity={0.55} resolution={512} color="#03060d" />
      </group>
    </>
  );
}

export default function HeroScene({ onReady }: { onReady: () => void }) {
  return (
    <SceneCanvas onReady={onReady}>
      <Composition />
    </SceneCanvas>
  );
}
