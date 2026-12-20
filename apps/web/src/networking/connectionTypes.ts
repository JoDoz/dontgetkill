export type ConnectionStatus = "idle" | "connecting" | "connected" | "error";

export type HudPlayer = {
  id: string;
  name: string;
  x: number;
  y: number;
  direction: number;
  health: number;
  alive: boolean;
  colorIndex: number;
  ready: boolean;
  connected: boolean;
  kills: number;
  lastInputSequence: number;
};

export type HudWall = {
  id: string;
  orientation: "h" | "v";
  line: number;
  slot: number;
  state: string;
  occupancy: number;
  transitionStartTime: number;
  durationMs: number;
};

export type HudSnapshot = {
  phase: string;
  roomCode: string;
  mazeSeed: number;
  mazeRevision: number;
  serverTime: number;
  countdownEndsAt: number;
  matchEndsAt: number;
  winnerId: string;
  draw: boolean;
  resultReason: string;
  players: HudPlayer[];
  walls: HudWall[];
};
