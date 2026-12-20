import { schema, t, type SchemaType } from "@colyseus/schema";

export const PlayerState = schema(
  {
    id: t.string().default(""),
    name: t.string().default(""),
    x: t.number().default(0),
    y: t.number().default(0),
    velocityX: t.number().default(0),
    velocityY: t.number().default(0),
    direction: t.number().default(0),
    health: t.number().default(100),
    alive: t.boolean().default(true),
    lastInputSequence: t.number().default(0),
    colorIndex: t.number().default(0),
    ready: t.boolean().default(false),
    connected: t.boolean().default(true),
    kills: t.number().default(0),
    spawnProtectedUntil: t.number().default(0),
  },
  "PlayerState",
);
export type PlayerState = SchemaType<typeof PlayerState>;

export const WallState = schema(
  {
    id: t.string().default(""),
    orientation: t.string().default("v"),
    line: t.number().default(0),
    slot: t.number().default(0),
    state: t.string().default("CLOSED"),
    movable: t.boolean().default(false),
    occupancy: t.number().default(1),
    transitionStartTime: t.number().default(0),
    durationMs: t.number().default(0),
  },
  "WallState",
);
export type WallState = SchemaType<typeof WallState>;

export const MazeRoomState = schema(
  {
    phase: t.string().default("LOBBY"),
    mazeWidth: t.number().default(11),
    mazeHeight: t.number().default(11),
    mazeSeed: t.number().default(0),
    mazeRevision: t.number().default(0),
    serverTime: t.number().default(0),
    countdownEndsAt: t.number().default(0),
    matchEndsAt: t.number().default(0),
    winnerId: t.string().default(""),
    draw: t.boolean().default(false),
    resultReason: t.string().default(""),
    roomCode: t.string().default(""),
    players: t.map(PlayerState),
    walls: t.array(WallState),
  },
  "MazeRoomState",
);
export type MazeRoomState = SchemaType<typeof MazeRoomState>;
