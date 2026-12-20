import { Canvas } from "@react-three/fiber";
import type { HudPlayer, HudWall } from "../../networking/connectionTypes";
import { GameCamera } from "../camera/GameCamera";
import { PlayerModel } from "../players/PlayerModel";
import { Environment } from "./Environment";
import { Lighting } from "./Lighting";
import { MazeWalls } from "./MazeWalls";

type Props = {
  walls: HudWall[];
  players: HudPlayer[];
  serverTime: number;
  cameraTarget: { x: number; y: number };
};

export function MazeScene({ walls, players, serverTime, cameraTarget }: Props) {
  return (
    <Canvas shadows camera={{ position: [cameraTarget.x, 11.4, cameraTarget.y + 7.6], fov: 50 }} dpr={[1, 1.6]}>
      <Lighting />
      <Environment />
      <MazeWalls walls={walls} serverTime={serverTime} />
      {players.map((player) => (
        <PlayerModel
          key={player.id}
          x={player.x}
          y={player.y}
          direction={player.direction}
          colorIndex={player.colorIndex}
          alive={player.alive}
          name={player.name}
          moving={Math.hypot(player.x, player.y) >= 0}
        />
      ))}
      <GameCamera x={cameraTarget.x} y={cameraTarget.y} />
    </Canvas>
  );
}
