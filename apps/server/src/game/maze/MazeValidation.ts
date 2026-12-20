import { wallId, type Cell, type Maze, type WallEdge } from "@maze/shared";

function key(cell: Cell): string {
  return `${cell.x},${cell.y}`;
}

function isPassable(wall: WallEdge | undefined): boolean {
  if (!wall) return false;
  return wall.occupancy < 0.5 && wall.state !== "CLOSED" && wall.state !== "CLOSING";
}

export function passageBetween(maze: Maze, a: Cell, b: Cell): WallEdge | undefined {
  if (a.y === b.y && Math.abs(a.x - b.x) === 1) {
    const line = Math.max(a.x, b.x);
    return maze.walls.find((wall) => wall.id === wallId("v", line, a.y));
  }
  if (a.x === b.x && Math.abs(a.y - b.y) === 1) {
    const line = Math.max(a.y, b.y);
    return maze.walls.find((wall) => wall.id === wallId("h", line, a.x));
  }
  return undefined;
}

export function reachableCells(maze: Maze, start: Cell): Set<string> {
  const seen = new Set<string>([key(start)]);
  const queue: Cell[] = [start];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const deltas = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];
    for (const delta of deltas) {
      const next = { x: current.x + delta.x, y: current.y + delta.y };
      if (next.x < 0 || next.y < 0 || next.x >= maze.width || next.y >= maze.height) continue;
      const id = key(next);
      if (seen.has(id)) continue;
      if (!isPassable(passageBetween(maze, current, next))) continue;
      seen.add(id);
      queue.push(next);
    }
  }

  return seen;
}

export function isMazeConnected(maze: Maze): boolean {
  const reached = reachableCells(maze, { x: 0, y: 0 });
  return reached.size === maze.width * maze.height;
}

export function livingPlayersConnected(maze: Maze, cells: Cell[]): boolean {
  if (cells.length <= 1) return true;
  const reached = reachableCells(maze, cells[0]);
  return cells.every((cell) => reached.has(key(cell)));
}

export function wallTouchesSpawn(wall: WallEdge, spawnCells: Cell[]): boolean {
  return spawnCells.some(
    (cell) =>
      (wall.cellA.x === cell.x && wall.cellA.y === cell.y) ||
      (wall.cellB !== null && wall.cellB.x === cell.x && wall.cellB.y === cell.y),
  );
}
