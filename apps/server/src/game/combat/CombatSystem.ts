import {
  GAME_CONFIG,
  distance,
  segmentIntersectsAabb,
  wallAabb,
  type WallEdge,
} from "@maze/shared";
import type { RuntimePlayer } from "../state/GameState";

export type CombatHit = {
  attackerId: string;
  targetId: string;
  damage: number;
  remainingHealth: number;
  eliminated: boolean;
};

function hasLineOfSight(ax: number, ay: number, bx: number, by: number, walls: WallEdge[]): boolean {
  for (const wall of walls) {
    const box = wallAabb(wall);
    if (!box) continue;
    if (segmentIntersectsAabb(ax, ay, bx, by, box)) {
      return false;
    }
  }
  return true;
}

function inAttackCone(attacker: RuntimePlayer, target: RuntimePlayer): boolean {
  const angleToTarget = Math.atan2(target.y - attacker.y, target.x - attacker.x);
  let delta = angleToTarget - attacker.direction;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return Math.abs(delta) <= GAME_CONFIG.attackConeRadians / 2;
}

export function tryAttack(
  attacker: RuntimePlayer,
  players: RuntimePlayer[],
  walls: WallEdge[],
  now: number,
): CombatHit | null {
  if (!attacker.alive) return null;
  if (now < attacker.attackReadyAt) return null;
  if (now < attacker.spawnProtectedUntil) return null;

  attacker.attackReadyAt = now + GAME_CONFIG.attackCooldownMs;
  attacker.lastAttackAt = now;

  let best: RuntimePlayer | null = null;
  let bestDistance = Infinity;

  for (const target of players) {
    if (target.id === attacker.id || !target.alive) continue;
    if (now < target.spawnProtectedUntil) continue;
    const dist = distance(attacker.x, attacker.y, target.x, target.y);
    if (dist > GAME_CONFIG.attackRange) continue;
    if (!inAttackCone(attacker, target)) continue;
    if (!hasLineOfSight(attacker.x, attacker.y, target.x, target.y, walls)) continue;
    if (dist < bestDistance) {
      best = target;
      bestDistance = dist;
    }
  }

  if (!best) return null;

  best.health = Math.max(0, best.health - GAME_CONFIG.attackDamage);
  const eliminated = best.health <= 0;
  if (eliminated) {
    best.alive = false;
    best.velocityX = 0;
    best.velocityY = 0;
    attacker.kills += 1;
  }

  return {
    attackerId: attacker.id,
    targetId: best.id,
    damage: GAME_CONFIG.attackDamage,
    remainingHealth: best.health,
    eliminated,
  };
}
