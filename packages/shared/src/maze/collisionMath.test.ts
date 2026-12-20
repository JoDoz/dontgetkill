import { describe, expect, it } from "vitest";
import { circleIntersectsAabb, resolveCircleAabb, segmentIntersectsAabb } from "./collisionMath";

describe("collisionMath", () => {
  const box = { minX: 0, minY: 0, maxX: 2, maxY: 1 };

  it("detects a circle overlapping a wall box", () => {
    expect(circleIntersectsAabb(1, 0.5, 0.3, box)).toBe(true);
    expect(circleIntersectsAabb(4, 4, 0.3, box)).toBe(false);
  });

  it("pushes a circle out of a wall box", () => {
    const resolved = resolveCircleAabb(1, 0.1, 0.3, box);
    expect(resolved.hit).toBe(true);
    expect(circleIntersectsAabb(resolved.x, resolved.y, 0.29, box)).toBe(false);
  });

  it("detects a line of sight blocked by a wall", () => {
    expect(segmentIntersectsAabb(-1, 0.5, 3, 0.5, box)).toBe(true);
    expect(segmentIntersectsAabb(-1, 3, 3, 3, box)).toBe(false);
  });
});
