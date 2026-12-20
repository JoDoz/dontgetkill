import { GAME_CONFIG, cornerSpawns, worldToCell } from "@maze/shared";
import { tryAttack } from "../combat/CombatSystem";
import { playersCaughtByWall } from "../collision/SweptWallCollision";
import { evaluateWinCondition } from "../match/WinCondition";
import { startMatch } from "../match/MatchLifecycle";
import { applyPlayerMovement } from "../players/PlayerMovement";
import { eliminatePlayer } from "../players/PlayerManager";
import type { GameRuntime, SimulationEvent } from "../state/GameState";

export function stepSimulation(runtime: GameRuntime, dt: number, roomId: string): SimulationEvent[] {
  runtime.now += dt * 1000;
  const events: SimulationEvent[] = [];
  const now = runtime.now;

  if (runtime.phase === "COUNTDOWN" && now >= runtime.countdownEndsAt) {
    startMatch(runtime, now, roomId);
  }

  if (runtime.phase !== "PLAYING") {
    return events;
  }

  for (const player of runtime.players.values()) {
    if (player.input && now - player.lastInputAt > GAME_CONFIG.inputTimeoutMs) {
      player.input = { ...player.input, dx: 0, dy: 0 };
    }
    applyPlayerMovement(player, player.input, dt, runtime.mazeState.maze.walls);
  }

  const spawnProtected = now < runtime.spawnProtectionEndsAt;
  const spawnCells = cornerSpawns().map((spawn) => ({ x: spawn.cellX, y: spawn.cellY }));
  const livingCells = [...runtime.players.values()]
    .filter((player) => player.alive)
    .map((player) => worldToCell(player.x, player.y));

  const warned = runtime.mutation.maybeWarn(now, spawnProtected, spawnCells, livingCells);
  for (const wall of warned) {
    events.push({
      type: "WALL_WARNING",
      wallId: wall.id,
      nextState: wall.occupancy < 0.5 ? "CLOSING" : "OPENING",
      durationMs: wall.durationMs,
    });
  }

  const previousStates = new Map(runtime.mazeState.maze.walls.map((wall) => [wall.id, wall.state]));
  const changedWalls = runtime.mutation.advance(now);
  for (const wall of changedWalls) {
    if (previousStates.get(wall.id) !== wall.state) {
      events.push({ type: "WALL_UPDATED", wallId: wall.id, state: wall.state });
    }
    const caught = playersCaughtByWall(wall, [...runtime.players.values()]);
    for (const playerId of caught) {
      const player = runtime.players.get(playerId);
      if (!player || !player.alive) continue;
      eliminatePlayer(player);
      events.push({ type: "PLAYER_ELIMINATED", playerId, killerId: null, cause: "wall" });
    }
  }

  const timedOut = now >= runtime.matchEndsAt;
  const result = evaluateWinCondition([...runtime.players.values()], runtime.startingPlayerCount, timedOut);
  if (result && !runtime.winnerDeclared) {
    runtime.winnerDeclared = true;
    runtime.result = result;
    runtime.phase = "GAME_OVER";
    events.push({ type: "MATCH_OVER", result });
  }

  return events;
}

export function applyAttack(runtime: GameRuntime, playerId: string): SimulationEvent[] {
  if (runtime.phase !== "PLAYING") return [];
  const attacker = runtime.players.get(playerId);
  if (!attacker) return [];

  const hit = tryAttack(attacker, [...runtime.players.values()], runtime.mazeState.maze.walls, runtime.now);
  if (!hit) return [];

  const events: SimulationEvent[] = [
    {
      type: "PLAYER_DAMAGED",
      attackerId: hit.attackerId,
      targetId: hit.targetId,
      health: hit.remainingHealth,
      damage: hit.damage,
    },
  ];

  if (hit.eliminated) {
    events.push({
      type: "PLAYER_ELIMINATED",
      playerId: hit.targetId,
      killerId: hit.attackerId,
      cause: "combat",
    });
  }

  const result = evaluateWinCondition([...runtime.players.values()], runtime.startingPlayerCount, false);
  if (result && !runtime.winnerDeclared) {
    runtime.winnerDeclared = true;
    runtime.result = result;
    runtime.phase = "GAME_OVER";
    events.push({ type: "MATCH_OVER", result });
  }

  return events;
}
