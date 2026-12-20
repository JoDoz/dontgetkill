import { GAME_CONFIG } from "../constants/gameConfig";
import type { SpawnPoint } from "../types/match";
import type { Aabb, Cell, WallEdge, WallOrientation } from "../types/maze";

const { cellSize, wallThickness, mazeWidth, mazeHeight } = GAME_CONFIG;

export function wallId(orientation: WallOrientation, line: number, slot: number): string {
  return `${orientation}:${line}:${slot}`;
}

export function cellCenter(cellX: number, cellY: number): { x: number; y: number } {
  return {
    x: (cellX + 0.5) * cellSize,
    y: (cellY + 0.5) * cellSize,
  };
}

export function worldToCell(x: number, y: number, width = mazeWidth, height = mazeHeight): Cell {
  return {
    x: Math.max(0, Math.min(width - 1, Math.floor(x / cellSize))),
    y: Math.max(0, Math.min(height - 1, Math.floor(y / cellSize))),
  };
}

export function mazeWorldSize(width = mazeWidth, height = mazeHeight): { width: number; height: number } {
  return { width: width * cellSize, height: height * cellSize };
}

export function cornerSpawns(width = mazeWidth, height = mazeHeight): SpawnPoint[] {
  const cells: Cell[] = [
    { x: 0, y: 0 },
    { x: width - 1, y: 0 },
    { x: 0, y: height - 1 },
    { x: width - 1, y: height - 1 },
  ];
  return cells.map((cell) => {
    const center = cellCenter(cell.x, cell.y);
    return { cellX: cell.x, cellY: cell.y, x: center.x, y: center.y };
  });
}

export function isOuterWall(wall: Pick<WallEdge, "orientation" | "line">, width = mazeWidth, height = mazeHeight): boolean {
  if (wall.orientation === "v") {
    return wall.line === 0 || wall.line === width;
  }
  return wall.line === 0 || wall.line === height;
}

export function wallAabb(wall: WallEdge, occupancy = wall.occupancy): Aabb | null {
  if (occupancy <= 0.001) {
    return null;
  }

  const half = wallThickness / 2;
  const span = cellSize * occupancy;

  if (wall.orientation === "v") {
    const x = wall.line * cellSize;
    const start = wall.slot * cellSize;
    return {
      minX: x - half,
      maxX: x + half,
      minY: start,
      maxY: start + span,
    };
  }

  const y = wall.line * cellSize;
  const start = wall.slot * cellSize;
  return {
    minX: start,
    maxX: start + span,
    minY: y - half,
    maxY: y + half,
  };
}

export function wallWorldSegment(wall: WallEdge): { x1: number; y1: number; x2: number; y2: number } {
  if (wall.orientation === "v") {
    const x = wall.line * cellSize;
    return {
      x1: x,
      y1: wall.slot * cellSize,
      x2: x,
      y2: (wall.slot + 1) * cellSize,
    };
  }
  const y = wall.line * cellSize;
  return {
    x1: wall.slot * cellSize,
    y1: y,
    x2: (wall.slot + 1) * cellSize,
    y2: y,
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function length(x: number, y: number): number {
  return Math.hypot(x, y);
}

export function normalize(x: number, y: number): { x: number; y: number } {
  const mag = Math.hypot(x, y);
  if (mag < 1e-6) {
    return { x: 0, y: 0 };
  }
  return { x: x / mag, y: y / mag };
}

export function distance(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}
