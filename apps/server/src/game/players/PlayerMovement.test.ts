import { describe, expect, it } from "vitest";
import { generateMaze } from "../maze/MazeGenerator";
import { createPlayer } from "./PlayerManager";
import { applyPlayerMovement } from "./PlayerMovement";
import { playerHitsWall } from "../collision/CollisionSystem";

describe("PlayerMovement", () => {
  it("does not let a player walk through a closed outer wall", () => {
    const maze = generateMaze(3);
    const player = createPlayer("p1", "A", 0);
    player.x = 1;
    player.y = 1;
    for (let i = 0; i < 30; i += 1) {
      applyPlayerMovement(player, { seq: i + 1, dx: -1, dy: 0 }, 1 / 30, maze.walls);
    }
    expect(player.x).toBeGreaterThan(0.45);
    expect(player.x).toBeLessThan(1);
    expect(playerHitsWall(player.x, player.y, maze.walls)).toBe(false);
  });
});
