export type PlayerInput = {
  seq: number;
  dx: number;
  dy: number;
};

export type AttackInput = {
  seq: number;
};

export type Player = {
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
  colorIndex: number;
  ready: boolean;
  connected: boolean;
  kills: number;
  spawnProtectedUntil: number;
};
