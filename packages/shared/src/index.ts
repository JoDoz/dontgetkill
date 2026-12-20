export { GAME_CONFIG, PLAYER_COLORS, ROOM_NAME } from "./constants/gameConfig";
export type { Cell, WallState, WallOrientation, WallEdge, Maze, Aabb } from "./types/maze";
export type { Player, PlayerInput, AttackInput } from "./types/player";
export type { MatchPhase, MatchResult, SpawnPoint } from "./types/match";
export { ClientMessage } from "./protocol/clientMessages";
export type { ClientMessageType } from "./protocol/clientMessages";
export { ServerMessage } from "./protocol/serverMessages";
export type {
  ServerMessageType,
  PlayerDamagedEvent,
  PlayerEliminatedEvent,
  WallWarningEvent,
  MatchOverEvent,
} from "./protocol/serverMessages";
export type { ReadyPayload, JoinOptions } from "./protocol/schemas";
export { mulberry32, hashSeed } from "./maze/rng";
export {
  wallId,
  cellCenter,
  worldToCell,
  mazeWorldSize,
  cornerSpawns,
  isOuterWall,
  wallAabb,
  wallWorldSegment,
  clamp,
  length,
  normalize,
  distance,
} from "./maze/geometry";
export { circleIntersectsAabb, resolveCircleAabb, segmentIntersectsAabb } from "./maze/collisionMath";
