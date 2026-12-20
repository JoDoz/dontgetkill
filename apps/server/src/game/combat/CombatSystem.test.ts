import { describe, expect, it } from "vitest";
import { generateMaze } from "../maze/MazeGenerator";
import { createPlayer } from "./../players/PlayerManager";
import { tryAttack } from "./CombatSystem";

describe("CombatSystem", () => {
  it("damages a nearby opponent and ignores eliminated attackers", () => {
    const maze = generateMaze(5);
    const attacker = createPlayer("a", "A", 0);
    const target = createPlayer("b", "B", 1);
    attacker.x = 5;
    attacker.y = 5;
    attacker.direction = 0;
    attacker.spawnProtectedUntil = 0;
    target.x = 5.8;
    target.y = 5;
    target.spawnProtectedUntil = 0;

    const hit = tryAttack(attacker, [attacker, target], maze.walls, 1000);
    expect(hit?.targetId).toBe("b");
    expect(target.health).toBeLessThan(100);

    attacker.alive = false;
    const blocked = tryAttack(attacker, [attacker, target], maze.walls, 3000);
    expect(blocked).toBeNull();
  });
});
