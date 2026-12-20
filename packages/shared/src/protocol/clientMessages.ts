export const ClientMessage = {
  PLAYER_INPUT: "PLAYER_INPUT",
  ATTACK_INPUT: "ATTACK_INPUT",
  READY: "READY",
  REMATCH: "REMATCH",
} as const;

export type ClientMessageType = (typeof ClientMessage)[keyof typeof ClientMessage];
