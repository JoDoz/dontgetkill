import { GAME_CONFIG, circleIntersectsAabb, wallAabb, type WallEdge } from "@maze/shared";

/**
 * Closing walls grow along their segment. Checking the occupancy at the end of
 * the tick is enough because occupancy only increases while CLOSING, so the
 * swept volume is the current AABB.
 */
export function playersCaughtByWall(
  wall: WallEdge,
  players: Array<{ id: string; x: number; y: number; alive: boolean }>,
  radius = GAME_CONFIG.playerRadius,
): string[] {
  // Only moving/just-closed walls crush. Resting against a stable closed wall is handled by movement collision.
  if (wall.state !== "CLOSING" && wall.state !== "CLOSED") {
    return [];
  }
  const box = wallAabb(wall);
  if (!box) return [];
  return players.filter((player) => player.alive && circleIntersectsAabb(player.x, player.y, radius, box)).map((player) => player.id);
}
