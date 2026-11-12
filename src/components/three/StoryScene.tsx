import { ContactShadows, Float, Sparkles } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type * as THREE from "three";
import { Cabochon, disposeMaterials, Earring, GoldAccents, makeMaterials, Pendant, Ring, SceneCanvas, usePointerRef, useTeardrop } from "./pieces";

/**
 * Our Story hero: a pressed-flower resin cabochon with loose petals and gold leaf drifting around it,
 * as if caught mid-pour. Decorative only; not a model of a specific STEILZA product.
 */

// Feel constants
const POINTER_FOLLOW = 2.2;
const TILT_Y = 0.24;
const TILT_X = 0.1;
const CAMERA_SHIFT = 0.3;
const SCROLL_TURN = 0.7; // extra yaw (rad) by the time the hero has scrolled away
const SCROLL_RISE = 0.9; // the pieces drift up (world units) as the page scrolls
const SCROLL_PUSH = 0.9; // camera dolly-in distance over the hero scroll

// Loose pressed petals: x, y, z, rotation z, scale, blush (true) or cream
const PETALS: [number, number, number, number, number, boolean][] = [
  [-1.75, 1.15, 0.4, 0.6, 0.42, true],
  [1.65, 1.35, -0.4, -0.9, 0.36, false],
  [2.15, -0.35, 0.6, 2.1, 0.32, true],
  [-2.2, -0.15, -0.8, -2.4, 0.3, false],
  [-0.9, -1.55, 1.1, 1.3, 0.34, true],
  [0.95, -1.7, -0.6, -0.4, 0.28, false],
  [0.2, 1.95, -1.0, 2.8, 0.26, true],
];

function Composition() {
  const m = useMemo(makeMaterials, []);
  const tear = useTeardrop();
  const rig = useRef<THREE.Group>(null);
  const pointer = usePointerRef();
  const scroll = useRef(0);
  const { viewport, camera } = useThree();

  useEffect(() => () => disposeMaterials(m), [m]);

  useEffect(() => {
    const onScroll = () => {
      scroll.current = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 0.8)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const wide = viewport.aspect > 1.25;
  const x = wide ? viewport.width * 0.21 : 0;
  const scale = Math.min(1, viewport.height / 4.9, (viewport.width * (wide ? 0.56 : 0.9)) / 5.6);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-POINTER_FOLLOW * dt);
    const s = scroll.current;
    const g = rig.current;
    if (g) {
      g.rotation.y += (pointer.current.x * TILT_Y + s * SCROLL_TURN - g.rotation.y) * k;
      g.rotation.x += (pointer.current.y * TILT_X - s * 0.15 - g.rotation.x) * k;
      g.position.y += (s * SCROLL_RISE - g.position.y) * k;
    }
    camera.position.x += (pointer.current.x * CAMERA_SHIFT - camera.position.x) * k;
    camera.position.y += (0.9 - pointer.current.y * CAMERA_SHIFT * 0.5 - camera.position.y) * k;
    camera.position.z += (7.4 - s * SCROLL_PUSH - camera.position.z) * k;
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <mesh material={m.backdrop} position={[x, 0.2, -5]}>
        <planeGeometry args={[44, 16]} />
      </mesh>
      <group position={[x, 0.05, 0]} scale={scale}>
        <group ref={rig}>
          <Float speed={1} rotationIntensity={0.3} floatIntensity={0.45}>
            <group position={[0.05, 0.1, 0]} rotation={[0.04, -0.32, 0.07]} scale={0.98}>
              <Cabochon m={m} resin={m.clear} flower={m.meadow} />
            </group>
          </Float>
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.7}>
            <group position={[-1.75, 0.55, -1.1]} rotation={[0.1, 0.6, -0.2]} scale={0.42}>
              <Pendant m={m} resin={m.ocean} flower={m.blossom} />
            </group>
          </Float>
          <Float speed={1.3} rotationIntensity={0.55} floatIntensity={0.6}>
            <group position={[1.7, -1.05, 0.55]} rotation={[0.5, -0.5, 0.3]} scale={0.78}>
              <Ring m={m} />
            </group>
          </Float>
          <Float speed={1.6} rotationIntensity={0.5} floatIntensity={0.7}>
            <group position={[1.95, 0.55, -0.9]} rotation={[0, 0.7, -0.1]} scale={0.5}>
              <Earring m={m} geo={tear} resin={m.rose} />
            </group>
          </Float>
          {PETALS.map(([px, py, pz, rz, ps, blush], i) => (
            <Float key={i} speed={0.9 + i * 0.15} rotationIntensity={1.1} floatIntensity={0.9}>
              <mesh material={blush ? m.petalBlush : m.petalCream} position={[px, py, pz]} rotation={[0.4 * (i % 3), 0.5, rz]} scale={ps}>
                <planeGeometry />
              </mesh>
            </Float>
          ))}
          <GoldAccents m={m} />
          <Sparkles count={36} scale={[7, 4.5, 3]} position={[0, 0.2, -1.5]} size={2.2} speed={0.22} opacity={0.7} color="#E2CEAA" />
          <Sparkles count={10} scale={[7, 4.5, 1]} position={[0, 0, 2.2]} size={6} speed={0.16} opacity={0.3} color="#C6A66B" />
        </group>
        <ContactShadows position={[0, -2.15, 0]} scale={9} blur={2.8} far={4.5} opacity={0.55} resolution={512} color="#03060d" />
      </group>
    </>
  );
}

export default function StoryScene({ onReady }: { onReady: () => void }) {
  return (
    <SceneCanvas onReady={onReady}>
      <Composition />
    </SceneCanvas>
  );
}
