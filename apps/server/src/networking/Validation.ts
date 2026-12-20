import { GAME_CONFIG, type AttackInput, type PlayerInput } from "@maze/shared";

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function parsePlayerInput(payload: unknown): PlayerInput | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as Record<string, unknown>;
  if (!isFiniteNumber(data.seq) || !isFiniteNumber(data.dx) || !isFiniteNumber(data.dy)) {
    return null;
  }
  const mag = Math.hypot(data.dx, data.dy);
  const scale = mag > 1 ? 1 / mag : 1;
  return {
    seq: Math.floor(data.seq),
    dx: data.dx * scale,
    dy: data.dy * scale,
  };
}

export function parseAttackInput(payload: unknown): AttackInput | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as Record<string, unknown>;
  if (!isFiniteNumber(data.seq)) return null;
  return { seq: Math.floor(data.seq) };
}

export function parseReady(payload: unknown): boolean | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as Record<string, unknown>;
  return typeof data.ready === "boolean" ? data.ready : null;
}

export function parseName(value: unknown): string {
  if (typeof value !== "string") return "Player";
  const trimmed = value.trim().slice(0, 16);
  return trimmed.length > 0 ? trimmed : "Player";
}

export function isNewerSequence(next: number, previous: number): boolean {
  return next > previous && next - previous < 10_000;
}

export { GAME_CONFIG };
