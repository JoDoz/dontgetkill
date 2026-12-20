export type MatchPhase = "LOBBY" | "COUNTDOWN" | "PLAYING" | "GAME_OVER";

export type MatchResult = {
  winnerId: string | null;
  draw: boolean;
  reason: "elimination" | "timeout" | "disconnect";
};

export type SpawnPoint = {
  cellX: number;
  cellY: number;
  x: number;
  y: number;
};
