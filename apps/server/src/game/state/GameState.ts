import type { MatchPhase, MatchResult, PlayerInput } from "@maze/shared";
import type { MazeState } from "../maze/MazeState";
import type { MazeMutation } from "../maze/MazeMutation";

export type RuntimePlayer = {
  id: string;
  name: string;
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  direction: number;
  health: number;
  alive: boolean;
  lastInputSequence: number;
  lastAttackSequence: number;
  colorIndex: number;
  ready: boolean;
  connected: boolean;
  kills: number;
  spawnProtectedUntil: number;
  attackReadyAt: number;
  lastAttackAt: number;
  input: PlayerInput | null;
  lastInputAt: number;
};

export type SimulationEvent =
  | { type: "WALL_WARNING"; wallId: string; nextState: "CLOSING" | "OPENING"; durationMs: number }
  | { type: "WALL_UPDATED"; wallId: string; state: string }
  | { type: "PLAYER_DAMAGED"; attackerId: string; targetId: string; health: number; damage: number }
  | { type: "PLAYER_ELIMINATED"; playerId: string; killerId: string | null; cause: "combat" | "wall" | "disconnect" }
  | { type: "MATCH_OVER"; result: MatchResult };

export type GameRuntime = {
  phase: MatchPhase;
  mazeState: MazeState;
  mutation: MazeMutation;
  players: Map<string, RuntimePlayer>;
  now: number;
  countdownEndsAt: number;
  matchEndsAt: number;
  spawnProtectionEndsAt: number;
  startingPlayerCount: number;
  result: MatchResult | null;
  winnerDeclared: boolean;
};
