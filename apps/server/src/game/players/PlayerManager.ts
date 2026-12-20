import { GAME_CONFIG, PLAYER_COLORS, cornerSpawns } from "@maze/shared";
import type { RuntimePlayer } from "../state/GameState";

export function createPlayer(id: string, name: string, colorIndex: number): RuntimePlayer {
  const spawn = cornerSpawns()[colorIndex] ?? cornerSpawns()[0];
  return {
    id,
    name: name.slice(0, 16) || `P${colorIndex + 1}`,
    x: spawn.x,
    y: spawn.y,
    velocityX: 0,
    velocityY: 0,
    direction: 0,
    health: GAME_CONFIG.playerMaxHealth,
    alive: true,
    lastInputSequence: 0,
    lastAttackSequence: 0,
    colorIndex,
    ready: false,
    connected: true,
    kills: 0,
    spawnProtectedUntil: 0,
    attackReadyAt: 0,
    lastAttackAt: 0,
    input: null,
    lastInputAt: 0,
  };
}

export function nextColorIndex(players: Map<string, RuntimePlayer>): number {
  const used = new Set([...players.values()].map((player) => player.colorIndex));
  for (let i = 0; i < PLAYER_COLORS.length; i += 1) {
    if (!used.has(i)) return i;
  }
  return players.size % PLAYER_COLORS.length;
}

export function resetPlayerForMatch(player: RuntimePlayer, now: number): void {
  const spawn = cornerSpawns()[player.colorIndex] ?? cornerSpawns()[0];
  player.x = spawn.x;
  player.y = spawn.y;
  player.velocityX = 0;
  player.velocityY = 0;
  player.health = GAME_CONFIG.playerMaxHealth;
  player.alive = true;
  player.kills = 0;
  player.input = null;
  player.attackReadyAt = 0;
  player.spawnProtectedUntil = now + GAME_CONFIG.spawnProtectionMs;
  player.ready = false;
}

export function eliminatePlayer(player: RuntimePlayer): void {
  player.alive = false;
  player.health = 0;
  player.velocityX = 0;
  player.velocityY = 0;
  player.input = null;
}
