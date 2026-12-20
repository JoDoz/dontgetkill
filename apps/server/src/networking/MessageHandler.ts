import { ClientMessage } from "@maze/shared";
import { applyAttack } from "../game/loop/GameLoop";
import { allPlayersReady, beginCountdown, resetToLobby } from "../game/match/MatchLifecycle";
import type { GameRuntime, SimulationEvent } from "../game/state/GameState";
import { isNewerSequence, parseAttackInput, parsePlayerInput, parseReady } from "./Validation";

export function handlePlayerInput(runtime: GameRuntime, playerId: string, payload: unknown): boolean {
  const player = runtime.players.get(playerId);
  const input = parsePlayerInput(payload);
  if (!player || !input || !player.alive) return false;
  if (!isNewerSequence(input.seq, player.lastInputSequence)) return false;
  player.lastInputSequence = input.seq;
  player.input = input;
  player.lastInputAt = runtime.now;
  return true;
}

export function handleAttack(runtime: GameRuntime, playerId: string, payload: unknown): SimulationEvent[] {
  const player = runtime.players.get(playerId);
  const input = parseAttackInput(payload);
  if (!player || !input) return [];
  if (!isNewerSequence(input.seq, player.lastAttackSequence)) return [];
  player.lastAttackSequence = input.seq;
  return applyAttack(runtime, playerId);
}

export function handleReady(runtime: GameRuntime, playerId: string, payload: unknown, now: number): boolean {
  if (runtime.phase !== "LOBBY") return false;
  const player = runtime.players.get(playerId);
  const ready = parseReady(payload);
  if (!player || ready === null) return false;
  player.ready = ready;
  if (allPlayersReady(runtime)) {
    beginCountdown(runtime, now);
    return true;
  }
  return false;
}

export function handleRematch(runtime: GameRuntime, playerId: string): boolean {
  if (runtime.phase !== "GAME_OVER") return false;
  const player = runtime.players.get(playerId);
  if (!player) return false;
  player.ready = true;
  const connected = [...runtime.players.values()].filter((entry) => entry.connected);
  if (connected.length > 0 && connected.every((entry) => entry.ready)) {
    resetToLobby(runtime);
    beginCountdown(runtime, runtime.now);
    return true;
  }
  return false;
}

export { ClientMessage };
