export const ServerMessage = {
  MATCH_COUNTDOWN: "MATCH_COUNTDOWN",
  MATCH_STARTED: "MATCH_STARTED",
  WALL_WARNING: "WALL_WARNING",
  WALL_UPDATED: "WALL_UPDATED",
  PLAYER_DAMAGED: "PLAYER_DAMAGED",
  PLAYER_ELIMINATED: "PLAYER_ELIMINATED",
  MATCH_OVER: "MATCH_OVER",
  ROOM_ERROR: "ROOM_ERROR",
} as const;

export type ServerMessageType = (typeof ServerMessage)[keyof typeof ServerMessage];

export type PlayerDamagedEvent = {
  attackerId: string;
  targetId: string;
  health: number;
  damage: number;
};

export type PlayerEliminatedEvent = {
  playerId: string;
  killerId: string | null;
  cause: "combat" | "wall" | "disconnect";
};

export type WallWarningEvent = {
  wallId: string;
  nextState: "CLOSING" | "OPENING";
  durationMs: number;
};

export type MatchOverEvent = {
  winnerId: string | null;
  draw: boolean;
  reason: "elimination" | "timeout" | "disconnect";
};
