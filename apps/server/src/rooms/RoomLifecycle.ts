import { GAME_CONFIG } from "@maze/shared";
import type { GameRuntime } from "../game/state/GameState";
import { createPlayer, eliminatePlayer, nextColorIndex } from "../game/players/PlayerManager";
import { parseName } from "../networking/Validation";
import type { MazeRoomState, PlayerState, WallState } from "./schema";
import { PlayerState as PlayerStateSchema, WallState as WallStateSchema } from "./schema";

export function addPlayerToRuntime(runtime: GameRuntime, sessionId: string, rawName: unknown): void {
  const colorIndex = nextColorIndex(runtime.players);
  runtime.players.set(sessionId, createPlayer(sessionId, parseName(rawName), colorIndex));
}

export function syncSchema(runtime: GameRuntime, state: MazeRoomState, roomCode: string): void {
  state.phase = runtime.phase;
  state.mazeWidth = runtime.mazeState.maze.width;
  state.mazeHeight = runtime.mazeState.maze.height;
  state.mazeSeed = runtime.mazeState.maze.seed;
  state.mazeRevision = runtime.mazeState.maze.revision;
  state.serverTime = runtime.now;
  state.countdownEndsAt = runtime.countdownEndsAt;
  state.matchEndsAt = runtime.matchEndsAt;
  state.winnerId = runtime.result?.winnerId ?? "";
  state.draw = runtime.result?.draw ?? false;
  state.resultReason = runtime.result?.reason ?? "";
  state.roomCode = roomCode;

  const seen = new Set<string>();
  for (const player of runtime.players.values()) {
    seen.add(player.id);
    let schemaPlayer = state.players.get(player.id);
    if (!schemaPlayer) {
      schemaPlayer = new PlayerStateSchema();
      state.players.set(player.id, schemaPlayer);
    }
    copyPlayer(player, schemaPlayer);
  }
  for (const id of [...state.players.keys()]) {
    if (!seen.has(id)) state.players.delete(id);
  }

  if (state.walls.length !== runtime.mazeState.maze.walls.length) {
    state.walls.splice(0, state.walls.length);
    for (const wall of runtime.mazeState.maze.walls) {
      const schemaWall = new WallStateSchema();
      copyWall(wall, schemaWall);
      state.walls.push(schemaWall);
    }
  } else {
    runtime.mazeState.maze.walls.forEach((wall, index) => {
      copyWall(wall, state.walls[index]);
    });
  }
}

function copyPlayer(player: GameRuntime["players"] extends Map<string, infer P> ? P : never, schemaPlayer: PlayerState): void {
  schemaPlayer.id = player.id;
  schemaPlayer.name = player.name;
  schemaPlayer.x = player.x;
  schemaPlayer.y = player.y;
  schemaPlayer.velocityX = player.velocityX;
  schemaPlayer.velocityY = player.velocityY;
  schemaPlayer.direction = player.direction;
  schemaPlayer.health = player.health;
  schemaPlayer.alive = player.alive;
  schemaPlayer.lastInputSequence = player.lastInputSequence;
  schemaPlayer.colorIndex = player.colorIndex;
  schemaPlayer.ready = player.ready;
  schemaPlayer.connected = player.connected;
  schemaPlayer.kills = player.kills;
  schemaPlayer.spawnProtectedUntil = player.spawnProtectedUntil;
}

function copyWall(
  wall: GameRuntime["mazeState"]["maze"]["walls"][number],
  schemaWall: WallState,
): void {
  schemaWall.id = wall.id;
  schemaWall.orientation = wall.orientation;
  schemaWall.line = wall.line;
  schemaWall.slot = wall.slot;
  schemaWall.state = wall.state;
  schemaWall.movable = wall.movable;
  schemaWall.occupancy = wall.occupancy;
  schemaWall.transitionStartTime = wall.transitionStartTime;
  schemaWall.durationMs = wall.durationMs;
}

export function markDisconnected(runtime: GameRuntime, sessionId: string): void {
  const player = runtime.players.get(sessionId);
  if (player) player.connected = false;
}

export function markReconnected(runtime: GameRuntime, sessionId: string): void {
  const player = runtime.players.get(sessionId);
  if (player) player.connected = true;
}

export function removeOrEliminate(runtime: GameRuntime, sessionId: string): { eliminated: boolean } {
  const player = runtime.players.get(sessionId);
  if (!player) return { eliminated: false };

  if (runtime.phase === "LOBBY" || runtime.phase === "GAME_OVER") {
    runtime.players.delete(sessionId);
    return { eliminated: false };
  }

  if (player.alive) {
    eliminatePlayer(player);
    runtime.players.delete(sessionId);
    return { eliminated: true };
  }

  runtime.players.delete(sessionId);
  return { eliminated: false };
}

export { GAME_CONFIG };
