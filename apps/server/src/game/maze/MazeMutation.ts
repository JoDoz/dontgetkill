import {
  GAME_CONFIG,
  mulberry32,
  type Cell,
  type WallEdge,
} from "@maze/shared";
import type { MazeState } from "./MazeState";
import { isMazeConnected, livingPlayersConnected, wallTouchesSpawn } from "./MazeValidation";

export type MutationIntent = {
  wallId: string;
  action: "close" | "open";
};

export class MazeMutation {
  private queue: string[] = [];
  private nextWaveAt = 0;
  private waveIndex = 0;

  constructor(private readonly mazeState: MazeState, seed: number) {
    const rng = mulberry32(seed ^ 0x9e3779b9);
    this.queue = mazeState.maze.walls
      .filter((wall) => wall.movable)
      .map((wall) => wall.id)
      .sort(() => rng() - 0.5);
  }

  schedule(now: number): void {
    this.nextWaveAt = now + GAME_CONFIG.mutationIntervalMs;
  }

  maybeWarn(
    now: number,
    spawnProtected: boolean,
    spawnCells: Cell[],
    livingCells: Cell[],
  ): WallEdge[] {
    if (now < this.nextWaveAt) return [];
    this.nextWaveAt = now + GAME_CONFIG.mutationIntervalMs;
    this.waveIndex += 1;

    const warned: WallEdge[] = [];
    let attempts = 0;

    while (warned.length < GAME_CONFIG.mutationsPerWave && attempts < this.queue.length) {
      const wallId = this.queue[(this.waveIndex * 7 + attempts) % this.queue.length];
      attempts += 1;
      const wall = this.mazeState.getWall(wallId);
      if (!wall || !wall.movable) continue;
      if (wall.state !== "OPEN" && wall.state !== "CLOSED") continue;
      if (spawnProtected && wallTouchesSpawn(wall, spawnCells)) continue;

      const action = wall.state === "OPEN" ? "close" : "open";
      if (!this.isSafe(wall, action, livingCells)) continue;

      wall.state = "WARNING";
      wall.transitionStartTime = now;
      wall.durationMs = GAME_CONFIG.wallWarningMs;
      warned.push(wall);
    }

    if (warned.length > 0) {
      this.mazeState.bumpRevision();
    }
    return warned;
  }

  advance(now: number): WallEdge[] {
    const changed: WallEdge[] = [];

    for (const wall of this.mazeState.maze.walls) {
      if (wall.state === "WARNING" && now >= wall.transitionStartTime + wall.durationMs) {
        const closing = wall.occupancy < 0.5;
        wall.state = closing ? "CLOSING" : "OPENING";
        wall.transitionStartTime = now;
        wall.durationMs = GAME_CONFIG.wallTransitionMs;
        changed.push(wall);
      } else if (wall.state === "CLOSING" || wall.state === "OPENING") {
        const t = Math.min(1, (now - wall.transitionStartTime) / wall.durationMs);
        wall.occupancy = wall.state === "CLOSING" ? t : 1 - t;
        if (t >= 1) {
          wall.occupancy = wall.state === "CLOSING" ? 1 : 0;
          wall.state = wall.state === "CLOSING" ? "CLOSED" : "OPEN";
          wall.durationMs = 0;
        }
        changed.push(wall);
      }
    }

    if (changed.length > 0) {
      this.mazeState.bumpRevision();
    }
    return changed;
  }

  private isSafe(wall: WallEdge, action: "close" | "open", livingCells: Cell[]): boolean {
    const previousState = wall.state;
    const previousOccupancy = wall.occupancy;
    wall.state = action === "close" ? "CLOSED" : "OPEN";
    wall.occupancy = action === "close" ? 1 : 0;

    const connected = isMazeConnected(this.mazeState.maze) && livingPlayersConnected(this.mazeState.maze, livingCells);

    wall.state = previousState;
    wall.occupancy = previousOccupancy;
    return connected;
  }
}
