import { describe, expect, it } from "vitest";
import { cornerSpawns } from "@maze/shared";
import { generateMaze } from "./MazeGenerator";
import { isMazeConnected, reachableCells } from "./MazeValidation";

describe("MazeGenerator", () => {
  it("is deterministic for a seed and keeps corner spawns reachable", () => {
    const a = generateMaze(99);
    const b = generateMaze(99);
    expect(a.walls.map((wall) => wall.state)).toEqual(b.walls.map((wall) => wall.state));
    expect(isMazeConnected(a)).toBe(true);

    const reached = reachableCells(a, { x: 0, y: 0 });
    for (const spawn of cornerSpawns()) {
      expect(reached.has(`${spawn.cellX},${spawn.cellY}`)).toBe(true);
    }
  });
});
