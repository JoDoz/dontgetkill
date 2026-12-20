export type LocalInput = {
  dx: number;
  dy: number;
  attack: boolean;
};

export class InputController {
  move = { dx: 0, dy: 0 };
  attackQueued = false;
  seq = 0;
  attackSeq = 0;

  setMove(dx: number, dy: number): void {
    this.move = { dx, dy };
  }

  queueAttack(): void {
    this.attackQueued = true;
  }

  consumeMove(): { seq: number; dx: number; dy: number } {
    this.seq += 1;
    return { seq: this.seq, dx: this.move.dx, dy: this.move.dy };
  }

  consumeAttack(): number | null {
    if (!this.attackQueued) return null;
    this.attackQueued = false;
    this.attackSeq += 1;
    return this.attackSeq;
  }
}
