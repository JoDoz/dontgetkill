import { GAME_CONFIG, hashSeed } from "@maze/shared";
import { generateMaze } from "../maze/MazeGenerator";
import { MazeMutation } from "../maze/MazeMutation";
import { MazeState } from "../maze/MazeState";
import { resetPlayerForMatch } from "../players/PlayerManager";
import type { GameRuntime } from "../state/GameState";

export function createRuntime(seed = Date.now() >>> 0): GameRuntime {
  const maze = generateMaze(seed);
  const mazeState = new MazeState(maze);
  return {
    phase: "LOBBY",
    mazeState,
    mutation: new MazeMutation(mazeState, seed),
    players: new Map(),
    now: 0,
    countdownEndsAt: 0,
    matchEndsAt: 0,
    spawnProtectionEndsAt: 0,
    startingPlayerCount: 0,
    result: null,
    winnerDeclared: false,
  };
}

export function allPlayersReady(runtime: GameRuntime): boolean {
  const connected = [...runtime.players.values()].filter((player) => player.connected);
  return connected.length > 0 && connected.every((player) => player.ready);
}

export function beginCountdown(runtime: GameRuntime, now: number): void {
  runtime.phase = "COUNTDOWN";
  runtime.countdownEndsAt = now + GAME_CONFIG.countdownMs;
  runtime.result = null;
  runtime.winnerDeclared = false;
}

export function startMatch(runtime: GameRuntime, now: number, roomId: string): void {
  const seed = hashSeed(`${roomId}:${now}:${runtime.mazeState.maze.revision}`);
  const maze = generateMaze(seed);
  runtime.mazeState = new MazeState(maze);
  runtime.mutation = new MazeMutation(runtime.mazeState, seed);
  runtime.mutation.schedule(now + GAME_CONFIG.spawnProtectionMs);
  runtime.phase = "PLAYING";
  runtime.startingPlayerCount = [...runtime.players.values()].filter((player) => player.connected).length;
  runtime.spawnProtectionEndsAt = now + GAME_CONFIG.spawnProtectionMs;
  runtime.matchEndsAt = now + GAME_CONFIG.matchDurationMs;
  runtime.result = null;
  runtime.winnerDeclared = false;

  for (const player of runtime.players.values()) {
    resetPlayerForMatch(player, now);
  }
}

export function resetToLobby(runtime: GameRuntime): void {
  runtime.phase = "LOBBY";
  runtime.result = null;
  runtime.winnerDeclared = false;
  runtime.countdownEndsAt = 0;
  runtime.matchEndsAt = 0;
  for (const player of runtime.players.values()) {
    player.ready = false;
    player.alive = true;
    player.health = GAME_CONFIG.playerMaxHealth;
    resetPlayerForMatch(player, 0);
    player.spawnProtectedUntil = 0;
  }
}
