import {
  GAME_CONFIG,
  cornerSpawns,
  mulberry32,
  wallId,
  type Maze,
  type WallEdge,
} from "@maze/shared";

function createClosedWalls(width: number, height: number): WallEdge[] {
  const walls: WallEdge[] = [];

  for (let x = 0; x <= width; x += 1) {
    for (let y = 0; y < height; y += 1) {
      const outer = x === 0 || x === width;
      walls.push({
        id: wallId("v", x, y),
        orientation: "v",
        line: x,
        slot: y,
        cellA: { x: Math.max(0, x - 1), y },
        cellB: outer ? null : { x, y },
        state: "CLOSED",
        movable: !outer,
        occupancy: 1,
        transitionStartTime: 0,
        durationMs: 0,
      });
    }
  }

  for (let y = 0; y <= height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const outer = y === 0 || y === height;
      walls.push({
        id: wallId("h", y, x),
        orientation: "h",
        line: y,
        slot: x,
        cellA: { x, y: Math.max(0, y - 1) },
        cellB: outer ? null : { x, y },
        state: "CLOSED",
        movable: !outer,
        occupancy: 1,
        transitionStartTime: 0,
        durationMs: 0,
      });
    }
  }

  return walls;
}

function openWall(wallsById: Map<string, WallEdge>, id: string): void {
  const wall = wallsById.get(id);
  if (!wall) return;
  wall.state = "OPEN";
  wall.occupancy = 0;
}

function neighbors(cellX: number, cellY: number, width: number, height: number) {
  const result: Array<{ x: number; y: number; wall: string }> = [];
  if (cellX > 0) result.push({ x: cellX - 1, y: cellY, wall: wallId("v", cellX, cellY) });
  if (cellX < width - 1) result.push({ x: cellX + 1, y: cellY, wall: wallId("v", cellX + 1, cellY) });
  if (cellY > 0) result.push({ x: cellX, y: cellY - 1, wall: wallId("h", cellY, cellX) });
  if (cellY < height - 1) result.push({ x: cellX, y: cellY + 1, wall: wallId("h", cellY + 1, cellX) });
  return result;
}

export function generateMaze(
  seed: number,
  width = GAME_CONFIG.mazeWidth,
  height = GAME_CONFIG.mazeHeight,
): Maze {
  const rng = mulberry32(seed);
  const walls = createClosedWalls(width, height);
  const wallsById = new Map(walls.map((wall) => [wall.id, wall]));
  const visited = new Set<string>();
  const stack: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }];
  visited.add("0,0");

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const options = neighbors(current.x, current.y, width, height).filter(
      (next) => !visited.has(`${next.x},${next.y}`),
    );

    if (options.length === 0) {
      stack.pop();
      continue;
    }

    const next = options[Math.floor(rng() * options.length)];
    openWall(wallsById, next.wall);
    visited.add(`${next.x},${next.y}`);
    stack.push({ x: next.x, y: next.y });
  }

  // Keep the four spawn pockets readable by opening one extra nearby passage.
  for (const spawn of cornerSpawns(width, height)) {
    const extras = neighbors(spawn.cellX, spawn.cellY, width, height);
    const pick = extras[Math.floor(rng() * extras.length)];
    if (pick) openWall(wallsById, pick.wall);
  }

  return {
    width,
    height,
    walls,
    revision: 1,
    seed,
  };
}
