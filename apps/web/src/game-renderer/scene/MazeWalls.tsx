import { RoundedBox } from "@react-three/drei";
import { GAME_CONFIG } from "@maze/shared";
import type { HudWall } from "../../networking/connectionTypes";
import { ASSET_MANIFEST } from "../assets/assetManifest";

type Props = {
  walls: HudWall[];
  serverTime: number;
};

function occupancyFor(wall: HudWall, serverTime: number): number {
  if (wall.state === "CLOSING" || wall.state === "OPENING") {
    const t = Math.min(1, Math.max(0, (serverTime - wall.transitionStartTime) / Math.max(1, wall.durationMs)));
    return wall.state === "CLOSING" ? t : 1 - t;
  }
  return wall.occupancy;
}

export function MazeWalls({ walls, serverTime }: Props) {
  return (
    <group>
      {walls.map((wall) => {
        const occupancy = occupancyFor(wall, serverTime);
        if (occupancy <= 0.02) return null;
        const length = GAME_CONFIG.cellSize * occupancy;
        const warning = wall.state === "WARNING";
        const color = warning ? ASSET_MANIFEST.palette.wallWarning : ASSET_MANIFEST.palette.wall;
        const position: [number, number, number] =
          wall.orientation === "v"
            ? [wall.line * GAME_CONFIG.cellSize, 0.55, wall.slot * GAME_CONFIG.cellSize + length / 2]
            : [wall.slot * GAME_CONFIG.cellSize + length / 2, 0.55, wall.line * GAME_CONFIG.cellSize];
        const args: [number, number, number] =
          wall.orientation === "v"
            ? [GAME_CONFIG.wallThickness, 1.1, Math.max(0.08, length)]
            : [Math.max(0.08, length), 1.1, GAME_CONFIG.wallThickness];

        return (
          <RoundedBox
            key={wall.id}
            args={args}
            radius={0.08}
            smoothness={3}
            position={position}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={color}
              emissive={warning ? "#ff4fb0" : "#2a1870"}
              emissiveIntensity={warning ? 0.9 : 0.18}
              roughness={0.45}
            />
          </RoundedBox>
        );
      })}
    </group>
  );
}
