import { ASSET_MANIFEST } from "../assets/assetManifest";

type Props = {
  position: [number, number, number];
};

export function Portal({ position }: Props) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.08, 12, 24]} />
        <meshStandardMaterial
          color={ASSET_MANIFEST.palette.portal}
          emissive={ASSET_MANIFEST.palette.portal}
          emissiveIntensity={1.8}
        />
      </mesh>
      <pointLight color={ASSET_MANIFEST.palette.portal} intensity={1.4} distance={4} />
    </group>
  );
}
