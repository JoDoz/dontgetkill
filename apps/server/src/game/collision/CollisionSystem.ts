import {
  GAME_CONFIG,
  circleIntersectsAabb,
  resolveCircleAabb,
  wallAabb,
  type WallEdge,
} from "@maze/shared";

export function resolvePlayerWalls(
  x: number,
  y: number,
  walls: WallEdge[],
  radius = GAME_CONFIG.playerRadius,
): { x: number; y: number } {
  let nextX = x;
  let nextY = y;
  const bounds = {
    minX: radius,
    minY: radius,
    maxX: GAME_CONFIG.mazeWidth * GAME_CONFIG.cellSize - radius,
    maxY: GAME_CONFIG.mazeHeight * GAME_CONFIG.cellSize - radius,
  };

  nextX = Math.max(bounds.minX, Math.min(bounds.maxX, nextX));
  nextY = Math.max(bounds.minY, Math.min(bounds.maxY, nextY));

  for (let pass = 0; pass < 3; pass += 1) {
    for (const wall of walls) {
      const box = wallAabb(wall);
      if (!box) continue;
      const resolved = resolveCircleAabb(nextX, nextY, radius, box);
      nextX = resolved.x;
      nextY = resolved.y;
    }
    nextX = Math.max(bounds.minX, Math.min(bounds.maxX, nextX));
    nextY = Math.max(bounds.minY, Math.min(bounds.maxY, nextY));
  }

  return { x: nextX, y: nextY };
}

export function playerHitsWall(x: number, y: number, walls: WallEdge[], radius = GAME_CONFIG.playerRadius): boolean {
  return walls.some((wall) => {
    const box = wallAabb(wall);
    return box ? circleIntersectsAabb(x, y, radius, box) : false;
  });
}
