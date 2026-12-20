export type Cell = {
  x: number;
  y: number;
};

export type WallState = "OPEN" | "CLOSED" | "WARNING" | "CLOSING" | "OPENING";

export type WallOrientation = "h" | "v";

export type WallEdge = {
  id: string;
  orientation: WallOrientation;
  /** Grid line index. Vertical walls use x as the line; horizontal walls use y. */
  line: number;
  /** Cell index along the wall. */
  slot: number;
  cellA: Cell;
  cellB: Cell | null;
  state: WallState;
  movable: boolean;
  occupancy: number;
  transitionStartTime: number;
  durationMs: number;
};

export type Maze = {
  width: number;
  height: number;
  walls: WallEdge[];
  revision: number;
  seed: number;
};

export type Aabb = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};
