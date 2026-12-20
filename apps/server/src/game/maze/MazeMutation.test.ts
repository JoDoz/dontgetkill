import { describe, expect, it } from "vitest";
import { generateMaze } from "./MazeGenerator";
import { MazeState } from "./MazeState";
import { MazeMutation } from "./MazeMutation";
import { isMazeConnected } from "./MazeValidation";
import { GAME_CONFIG } from "@maze/shared";

describe("MazeMutation", () => {
  it("warns before changing a wall and keeps the maze connected", () => {
    const maze = generateMaze(42);
    const state = new MazeState(maze);
    const mutation = new MazeMutation(state, 42);
    mutation.schedule(0);

    const warned = mutation.maybeWarn(GAME_CONFIG.mutationIntervalMs, false, [], [{ x: 0, y: 0 }]);
    expect(warned.length).toBeGreaterThan(0);
    expect(warned.every((wall) => wall.state === "WARNING")).toBe(true);

    mutation.advance(GAME_CONFIG.mutationIntervalMs + GAME_CONFIG.wallWarningMs);
    mutation.advance(GAME_CONFIG.mutationIntervalMs + GAME_CONFIG.wallWarningMs + GAME_CONFIG.wallTransitionMs);
    expect(isMazeConnected(state.maze)).toBe(true);
  });
});
