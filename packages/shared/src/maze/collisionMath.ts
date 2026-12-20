import type { Aabb } from "../types/maze";
import { clamp } from "./geometry";

export function circleIntersectsAabb(cx: number, cy: number, radius: number, box: Aabb): boolean {
  const nearestX = clamp(cx, box.minX, box.maxX);
  const nearestY = clamp(cy, box.minY, box.maxY);
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < radius * radius;
}

export function resolveCircleAabb(
  cx: number,
  cy: number,
  radius: number,
  box: Aabb,
): { x: number; y: number; hit: boolean } {
  const nearestX = clamp(cx, box.minX, box.maxX);
  const nearestY = clamp(cy, box.minY, box.maxY);
  let dx = cx - nearestX;
  let dy = cy - nearestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) {
    return { x: cx, y: cy, hit: false };
  }

  if (distSq < 1e-10) {
    const left = Math.abs(cx - box.minX);
    const right = Math.abs(box.maxX - cx);
    const top = Math.abs(cy - box.minY);
    const bottom = Math.abs(box.maxY - cy);
    const min = Math.min(left, right, top, bottom);
    if (min === left) return { x: box.minX - radius, y: cy, hit: true };
    if (min === right) return { x: box.maxX + radius, y: cy, hit: true };
    if (min === top) return { x: cx, y: box.minY - radius, hit: true };
    return { x: cx, y: box.maxY + radius, hit: true };
  }

  const dist = Math.sqrt(distSq);
  const push = (radius - dist + 0.0001) / dist;
  return { x: cx + dx * push, y: cy + dy * push, hit: true };
}

export function segmentIntersectsAabb(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  box: Aabb,
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let tMin = 0;
  let tMax = 1;

  const slabs: Array<[number, number, number, number]> = [
    [x1, dx, box.minX, box.maxX],
    [y1, dy, box.minY, box.maxY],
  ];

  for (const [origin, delta, min, max] of slabs) {
    if (Math.abs(delta) < 1e-8) {
      if (origin < min || origin > max) return false;
      continue;
    }
    let t1 = (min - origin) / delta;
    let t2 = (max - origin) / delta;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return false;
  }
  return true;
}
