import { describe, expect, it } from "vitest";
import { createPlayer } from "../players/PlayerManager";
import { evaluateWinCondition } from "./WinCondition";

describe("WinCondition", () => {
  it("declares a single winner once only one living player remains", () => {
    const a = createPlayer("a", "A", 0);
    const b = createPlayer("b", "B", 1);
    b.alive = false;
    const result = evaluateWinCondition([a, b], 2, false);
    expect(result).toEqual({ winnerId: "a", draw: false, reason: "elimination" });
  });
});
