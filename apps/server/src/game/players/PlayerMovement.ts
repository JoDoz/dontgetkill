import { GAME_CONFIG, normalize, type PlayerInput } from "@maze/shared";
import { resolvePlayerWalls } from "../collision/CollisionSystem";
import type { WallEdge } from "@maze/shared";
import type { RuntimePlayer } from "../state/GameState";

export function applyPlayerMovement(
  player: RuntimePlayer,
  input: PlayerInput | null,
  dt: number,
  walls: WallEdge[],
): void {
  if (!player.alive) {
    player.velocityX = 0;
    player.velocityY = 0;
    return;
  }

  const direction = input ? normalize(input.dx, input.dy) : { x: 0, y: 0 };
  player.velocityX = direction.x * GAME_CONFIG.playerSpeed;
  player.velocityY = direction.y * GAME_CONFIG.playerSpeed;

  if (direction.x !== 0 || direction.y !== 0) {
    player.direction = Math.atan2(direction.y, direction.x);
  }

  const proposedX = player.x + player.velocityX * dt;
  const proposedY = player.y + player.velocityY * dt;
  const resolved = resolvePlayerWalls(proposedX, proposedY, walls);
  player.x = resolved.x;
  player.y = resolved.y;
}
