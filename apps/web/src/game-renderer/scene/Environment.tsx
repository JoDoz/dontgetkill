import { GAME_CONFIG, mazeWorldSize } from "@maze/shared";
import { ASSET_MANIFEST } from "../assets/assetManifest";
import { Portal } from "../effects/Portal";

export function Environment() {
  const size = mazeWorldSize();
  const trees: Array<[number, number, number]> = [];
  for (let i = 0; i < 18; i += 1) {
    const edge = i % 4;
    const t = (i / 18) * (edge < 2 ? size.width : size.height);
    if (edge === 0) trees.push([t, 0, -1.1]);
    if (edge === 1) trees.push([t, 0, size.height + 1.1]);
    if (edge === 2) trees.push([-1.1, 0, t]);
    if (edge === 3) trees.push([size.width + 1.1, 0, t]);
  }

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[size.width / 2, 0, size.height / 2]} receiveShadow>
        <planeGeometry args={[size.width + 6, size.height + 6]} />
        <meshStandardMaterial color={ASSET_MANIFEST.palette.ground} />
      </mesh>
      {trees.map((position, index) => (
        <group key={index} position={position}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.7, 6]} />
            <meshStandardMaterial color="#3b2a55" />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <coneGeometry args={[0.42, 0.9, 7]} />
            <meshStandardMaterial color={ASSET_MANIFEST.palette.tree} />
          </mesh>
        </group>
      ))}
      {[
        [1.2, 0.18, 1.4],
        [size.width - 1.3, 0.18, 1.6],
        [1.4, 0.18, size.height - 1.5],
        [size.width - 1.5, 0.18, size.height - 1.3],
      ].map((position, index) => (
        <mesh key={`rock-${index}`} position={position as [number, number, number]} castShadow>
          <dodecahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color={ASSET_MANIFEST.palette.rock} />
        </mesh>
      ))}
      <Portal position={[0.7, 0.45, 0.7]} />
      <Portal position={[size.width - 0.7, 0.45, 0.7]} />
      <Portal position={[0.7, 0.45, size.height - 0.7]} />
      <Portal position={[size.width - 0.7, 0.45, size.height - 0.7]} />
      <mesh position={[size.width / 2, -0.02, size.height / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.22, 8]} />
        <meshBasicMaterial color={GAME_CONFIG.cellSize ? "#2a335f" : "#2a335f"} />
      </mesh>
    </group>
  );
}
