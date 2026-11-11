import { ContactShadows, Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Decorative hero composition: artistic resin pieces (pendant, earrings, ring) with gold accents.
 * These are stylised impressions, not models of specific STEILZA products.
 */

// Feel constants
const POINTER_FOLLOW = 2.4; // how quickly the composition eases toward the pointer
const TILT_Y = 0.26; // max yaw (rad) from horizontal pointer
const TILT_X = 0.12; // max pitch (rad) from vertical pointer
const CAMERA_SHIFT = 0.35; // camera parallax distance

const GOLD = "#d4b47a";
const NAVY = "#111827";

type Mats = ReturnType<typeof makeMaterials>;

function makeFlowerTexture(petal: string, edge: string, centre: string, leaves: boolean) {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  g.translate(s / 2, s / 2);
  if (leaves) {
    for (const a of [-2.4, 0.85, 2.55]) {
      g.save();
      g.rotate(a);
      g.fillStyle = "#71895a";
      g.beginPath();
      g.ellipse(0, -80, 13, 40, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#4e6640";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(0, -44);
      g.lineTo(0, -118);
      g.stroke();
      g.restore();
    }
  }
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i / 5) * Math.PI * 2 + 0.2);
    const grad = g.createRadialGradient(0, -20, 4, 0, -46, 52);
    grad.addColorStop(0, edge);
    grad.addColorStop(0.55, petal);
    grad.addColorStop(1, edge);
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(0, -44, 25, 44, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,0.25)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, -10);
    g.lineTo(0, -78);
    g.stroke();
    g.restore();
  }
  g.fillStyle = centre;
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4;
    const r = Math.sqrt(i) * 3.2;
    g.beginPath();
    g.arc(Math.cos(a) * r, Math.sin(a) * r, 3, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeBackdropTexture() {
  const w = 1024;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = NAVY;
  g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w / 2, h * 0.46, 10, w / 2, h * 0.46, h * 0.62);
  glow.addColorStop(0, "#2c3c5c");
  glow.addColorStop(0.55, "#1a2438");
  glow.addColorStop(1, NAVY);
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  const gold = g.createRadialGradient(w * 0.62, h * 0.22, 4, w * 0.62, h * 0.22, h * 0.35);
  gold.addColorStop(0, "rgba(198,166,107,0.16)");
  gold.addColorStop(1, "rgba(198,166,107,0)");
  g.fillStyle = gold;
  g.fillRect(0, 0, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMaterials() {
  const resin = (color: string, attenuation: string, distance = 1.6) =>
    new THREE.MeshPhysicalMaterial({
      color,
      transmission: 1,
      thickness: 0.6,
      roughness: 0.05,
      ior: 1.52,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      attenuationColor: new THREE.Color(attenuation),
      attenuationDistance: distance,
      envMapIntensity: 1.2,
    });
  const flower = (tex: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75 });
  return {
    gold: new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.2, envMapIntensity: 1.4 }),
    goldSoft: new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.35, envMapIntensity: 1 }),
    clear: resin("#fbf6ec", "#f2e6cf", 3),
    ocean: resin("#bfe3ea", "#2f7f95", 1.1),
    amber: resin("#f5d9a8", "#d99a4a", 1.2),
    rose: resin("#f7e3e6", "#e7a9b6", 2),
    meadow: flower(makeFlowerTexture("#f3c9d2", "#fdf3f1", "#d8a64e", true)),
    blossom: flower(makeFlowerTexture("#f6b9c8", "#fff1f4", "#c9893e", false)),
    marigold: flower(makeFlowerTexture("#f2b85b", "#fbe3a8", "#9a5a1e", false)),
    backdrop: new THREE.MeshBasicMaterial({ map: makeBackdropTexture(), toneMapped: false }),
  };
}

function useTeardrop() {
  return useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI;
      pts.push(new THREE.Vector2(0.62 * Math.sin(a) * Math.pow(Math.cos(a / 2), 0.85), -Math.cos(a)));
    }
    return new THREE.LatheGeometry(pts, 64);
  }, []);
}

function Pendant({ m, resin, flower }: { m: Mats; resin: THREE.Material; flower: THREE.Material }) {
  return (
    <group>
      <mesh material={m.gold} castShadow>
        <torusGeometry args={[1, 0.075, 32, 128]} />
      </mesh>
      <mesh material={resin} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.97, 0.97, 0.18, 96]} />
      </mesh>
      <mesh material={flower} scale={1.55}>
        <planeGeometry />
      </mesh>
      <mesh material={m.gold} position={[0, 1.15, 0]} rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.13, 0.035, 16, 48]} />
      </mesh>
    </group>
  );
}

function Earring({ m, geo, resin }: { m: Mats; geo: THREE.BufferGeometry; resin: THREE.Material }) {
  const hook = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.02, 0),
      new THREE.Vector3(0, 1.3, 0),
      new THREE.Vector3(0.1, 1.58, 0),
      new THREE.Vector3(-0.05, 1.78, 0),
      new THREE.Vector3(-0.24, 1.66, 0),
      new THREE.Vector3(-0.28, 1.38, 0),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.02, 8, false);
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={resin} scale={[1, 1, 0.4]} />
      <mesh material={m.meadow} position={[0, -0.28, 0]} scale={0.8}>
        <planeGeometry />
      </mesh>
      <mesh material={m.gold} position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.07, 24, 16]} />
      </mesh>
      <mesh geometry={hook} material={m.gold} />
    </group>
  );
}

function Ring({ m }: { m: Mats }) {
  return (
    <group>
      <mesh material={m.gold}>
        <torusGeometry args={[0.6, 0.065, 32, 128]} />
      </mesh>
      <group position={[0, 0.66, 0]}>
        <mesh material={m.amber} scale={[1, 0.55, 1]}>
          <sphereGeometry args={[0.34, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={m.marigold} rotation-x={-Math.PI / 2} position-y={0.04} scale={0.5}>
          <planeGeometry />
        </mesh>
        <mesh material={m.gold} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.34, 0.03, 16, 64]} />
        </mesh>
      </group>
    </group>
  );
}

function GoldAccents({ m }: { m: Mats }) {
  const beads: [number, number, number, number][] = [
    [-1.9, 1.4, -0.6, 0.07],
    [2.2, -0.2, 0.4, 0.06],
    [-0.4, -1.75, 0.9, 0.05],
    [1.0, 1.75, -1.2, 0.08],
    [-2.3, -0.6, -1.4, 0.05],
  ];
  return (
    <group>
      <mesh material={m.goldSoft} rotation={[1.25, 0.35, 0.5]}>
        <torusGeometry args={[2.35, 0.009, 8, 220, Math.PI * 1.25]} />
      </mesh>
      <mesh material={m.goldSoft} rotation={[1.45, -0.5, 2.2]}>
        <torusGeometry args={[2.8, 0.007, 8, 220, Math.PI * 0.8]} />
      </mesh>
      {beads.map(([x, y, z, r], i) => (
        <Float key={i} speed={1.2 + i * 0.3} floatIntensity={0.6} rotationIntensity={0}>
          <mesh material={m.gold} position={[x, y, z]}>
            <sphereGeometry args={[r, 24, 16]} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function Composition() {
  const m = useMemo(makeMaterials, []);
  const tear = useTeardrop();
  const rig = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { viewport, camera } = useThree();

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    return () => {
      Object.values(m).forEach((mat) => {
        if ("map" in mat && mat.map) mat.map.dispose();
        mat.dispose();
      });
      tear.dispose();
    };
  }, [m, tear]);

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

/** Calls onReady once real frames have drawn. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    if (frames.current > 2) {
      done.current = true;
      onReady();
    }
  });
  return null;
}

export default function HeroScene({ onReady }: { onReady: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Stop rendering while the hero is scrolled out of view.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setVisible(entries[0]?.isIntersecting ?? true), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.9, 7.4], fov: 34 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[NAVY]} />
        <ambientLight intensity={0.35} />
        <spotLight position={[4, 6, 5]} angle={0.5} penumbra={0.8} intensity={60} color="#fff3dc" />
        <pointLight position={[-5, 1, -2]} intensity={12} color="#8fa6d8" />
        <Environment resolution={256}>
          <Lightformer intensity={2.2} position={[0, 5, 2]} scale={[10, 4, 1]} rotation-x={Math.PI / 2} />
          <Lightformer intensity={1.4} color="#ffe6bf" position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer intensity={0.9} color="#9fb4e0" position={[-5, 0, -1]} rotation-y={Math.PI / 2} scale={[12, 1.2, 1]} />
          <Lightformer intensity={0.6} position={[0, -3, 4]} scale={[6, 1, 1]} />
        </Environment>
        <Composition />
        <ReadySignal onReady={onReady} />
      </Canvas>
    </div>
  );
}
