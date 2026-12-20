import { GAME_CONFIG } from "@maze/shared";
import type { HudPlayer } from "./connectionTypes";

type Sample = HudPlayer & { receivedAt: number };

export class StateInterpolator {
  private buffers = new Map<string, Sample[]>();

  push(players: HudPlayer[], now: number): void {
    const seen = new Set<string>();
    for (const player of players) {
      seen.add(player.id);
      const buffer = this.buffers.get(player.id) ?? [];
      buffer.push({ ...player, receivedAt: now });
      while (buffer.length > 12) buffer.shift();
      this.buffers.set(player.id, buffer);
    }
    for (const id of [...this.buffers.keys()]) {
      if (!seen.has(id)) this.buffers.delete(id);
    }
  }

  sample(playerId: string, now: number): HudPlayer | null {
    const buffer = this.buffers.get(playerId);
    if (!buffer || buffer.length === 0) return null;
    const renderTime = now - GAME_CONFIG.interpolationDelayMs;
    if (buffer.length === 1 || renderTime <= buffer[0].receivedAt) {
      return buffer[0];
    }

    for (let i = 1; i < buffer.length; i += 1) {
      const prev = buffer[i - 1];
      const next = buffer[i];
      if (renderTime <= next.receivedAt) {
        const span = Math.max(1, next.receivedAt - prev.receivedAt);
        const t = (renderTime - prev.receivedAt) / span;
        return {
          ...next,
          x: prev.x + (next.x - prev.x) * t,
          y: prev.y + (next.y - prev.y) * t,
          direction: lerpAngle(prev.direction, next.direction, t),
        };
      }
    }

    return buffer[buffer.length - 1];
  }
}

function lerpAngle(a: number, b: number, t: number): number {
  let delta = b - a;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return a + delta * t;
}
