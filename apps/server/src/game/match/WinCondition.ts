import type { MatchResult } from "@maze/shared";
import type { RuntimePlayer } from "../state/GameState";

export function evaluateWinCondition(
  players: RuntimePlayer[],
  startingPlayerCount: number,
  timedOut: boolean,
): MatchResult | null {
  const living = players.filter((player) => player.alive);

  if (living.length === 0) {
    return { winnerId: null, draw: true, reason: timedOut ? "timeout" : "elimination" };
  }

  if (startingPlayerCount <= 1) {
    if (!living[0].alive) {
      return { winnerId: null, draw: true, reason: "elimination" };
    }
    if (timedOut) {
      return { winnerId: living[0].id, draw: false, reason: "timeout" };
    }
    return null;
  }

  if (living.length === 1) {
    return { winnerId: living[0].id, draw: false, reason: "elimination" };
  }

  if (timedOut) {
    const ranked = [...living].sort((a, b) => b.health - a.health || b.kills - a.kills);
    if (ranked[0].health === ranked[1].health && ranked[0].kills === ranked[1].kills) {
      return { winnerId: null, draw: true, reason: "timeout" };
    }
    return { winnerId: ranked[0].id, draw: false, reason: "timeout" };
  }

  return null;
}
