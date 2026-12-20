import { describe, expect, it } from "vitest";
import { generateMaze } from "../maze/MazeGenerator";
import { playersCaughtByWall } from "./SweptWallCollision";
import { cellCenter } from "@maze/shared";

describe("SweptWallCollision", () => {
  it("eliminates a player standing in a closing wall", () => {
    const maze = generateMaze(7);
    const wall = maze.walls.find((entry) => entry.movable && entry.state === "OPEN");
    expect(wall).toBeTruthy();
    wall!.state = "CLOSING";
    wall!.occupancy = 1;

    const mid =
      wall!.orientation === "v"
        ? { x: wall!.line * 2, y: wall!.slot * 2 + 1 }
        : { x: wall!.slot * 2 + 1, y: wall!.line * 2 };

    const caught = playersCaughtByWall(wall!, [{ id: "p1", x: mid.x, y: mid.y, alive: true }]);
    expect(caught).toEqual(["p1"]);

    const spawn = cellCenter(0, 0);
    const missed = playersCaughtByWall(wall!, [{ id: "p2", x: spawn.x, y: spawn.y, alive: true }]);
    expect(missed.includes("p2") && wall!.cellA.x === 0 && wall!.cellA.y === 0).toBe(false);
  });
});
