export const GAME_CONFIG = {
  maxPlayers: 4,
  tickRate: 30,
  patchRateMs: 50,
  mazeWidth: 11,
  mazeHeight: 11,
  cellSize: 2,
  wallThickness: 0.32,
  playerRadius: 0.34,
  playerSpeed: 3.8,
  playerMaxHealth: 100,
  attackRange: 1.55,
  attackDamage: 34,
  attackCooldownMs: 700,
  attackConeRadians: Math.PI * 0.7,
  spawnProtectionMs: 3000,
  wallWarningMs: 3000,
  wallTransitionMs: 1000,
  mutationIntervalMs: 8000,
  mutationsPerWave: 2,
  countdownMs: 3000,
  matchDurationMs: 180_000,
  reconnectSeconds: 20,
  interpolationDelayMs: 100,
  inputTimeoutMs: 250,
} as const;

export const PLAYER_COLORS = ["#7c5cff", "#ff6b9d", "#3ee0c5", "#ffc857"] as const;

export const ROOM_NAME = "maze_survival";
