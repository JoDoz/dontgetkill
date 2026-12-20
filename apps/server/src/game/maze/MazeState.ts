import type { Maze, WallEdge } from "@maze/shared";

export class MazeState {
  maze: Maze;
  wallsById: Map<string, WallEdge>;

  constructor(maze: Maze) {
    this.maze = maze;
    this.wallsById = new Map(maze.walls.map((wall) => [wall.id, wall]));
  }

  getWall(id: string): WallEdge | undefined {
    return this.wallsById.get(id);
  }

  bumpRevision(): void {
    this.maze.revision += 1;
  }

  cloneWalls(): WallEdge[] {
    return this.maze.walls.map((wall) => ({ ...wall, cellA: { ...wall.cellA }, cellB: wall.cellB ? { ...wall.cellB } : null }));
  }
}
