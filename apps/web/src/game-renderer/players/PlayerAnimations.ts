export function walkBob(time: number, moving: boolean): number {
  return moving ? Math.sin(time * 10) * 0.06 : Math.sin(time * 2) * 0.02;
}
