import { useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
function CameraRig({ reset }: { reset: number }) {
  const { camera, gl, invalidate, size } = useThree();
  useEffect(() => {
    camera.position.set(
      0.35,
      -3.0,
      Math.max(6.1, (6.1 * size.height) / size.width),
    );
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 14;
    controls.addEventListener("change", () => invalidate());
    controls.update();
    invalidate();
    return () => controls.dispose();
  }, [camera, gl, invalidate, reset, size.width, size.height]);
  return null;
}
function Board({
  surface,
  width,
  height,
  depth,
  finish,
}: {
  surface: HTMLCanvasElement;
  width: number;
  height: number;
  depth: number;
  finish: string;
}) {
  const texture = useMemo(() => {
    const map = new THREE.CanvasTexture(surface);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [surface]);
  useEffect(() => () => texture.dispose(), [texture]);
  const geometry = useMemo(() => {
    const w = width / 100,
      h = height / 100,
      r = 0.12,
      s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: depth / 100,
      bevelEnabled: false,
      curveSegments: 10,
    });
    const pos = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++)
      uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    g.translate(0, 0, -depth / 200);
    return g;
  }, [width, height, depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        attach="material-0"
        map={texture}
        roughness={0.88}
      />
      <meshStandardMaterial
        attach="material-1"
        color={finish === "Walnut" ? "#734a32" : "#a57046"}
      />
    </mesh>
  );
}
export function Scene(props: Parameters<typeof Board>[0] & { reset: number }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.7]}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      camera={{ fov: 42, near: 0.1, far: 40 }}
      onCreated={({ gl }) => {
        gl.setClearColor("#deded1");
      }}
    >
      <ambientLight intensity={1.65} />
      <directionalLight position={[-2, 4, 6]} intensity={2} />
      <CameraRig reset={props.reset} />
      <Board {...props} />
    </Canvas>
  );
}
