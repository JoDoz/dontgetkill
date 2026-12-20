import { Client, type Room } from "@colyseus/sdk";
import { ClientMessage, ROOM_NAME } from "@maze/shared";
import type { HudSnapshot } from "./connectionTypes";

function serverUrl(): string {
  const protocol = window.location.protocol === "https:" ? "https" : "http";
  return `${protocol}://${window.location.hostname}:2567`;
}

export class GameConnection {
  private client = new Client(serverUrl());
  room: Room | null = null;

  async create(name: string): Promise<Room> {
    this.room = await this.client.create(ROOM_NAME, { name });
    this.persistToken();
    return this.room;
  }

  async join(name: string, roomCode: string): Promise<Room> {
    this.room = await this.client.joinById(roomCode.trim(), { name });
    this.persistToken();
    return this.room;
  }

  async reconnect(): Promise<Room | null> {
    const token = sessionStorage.getItem("maze-reconnect");
    if (!token) return null;
    this.room = await this.client.reconnect(token);
    this.persistToken();
    return this.room;
  }

  sendInput(seq: number, dx: number, dy: number): void {
    this.room?.send(ClientMessage.PLAYER_INPUT, { seq, dx, dy });
  }

  sendAttack(seq: number): void {
    this.room?.send(ClientMessage.ATTACK_INPUT, { seq });
  }

  sendReady(ready: boolean): void {
    this.room?.send(ClientMessage.READY, { ready });
  }

  sendRematch(): void {
    this.room?.send(ClientMessage.REMATCH, {});
  }

  snapshot(): HudSnapshot | null {
    const state = this.room?.state as Record<string, unknown> | undefined;
    if (!state) return null;

    const playersMap = state.players as { forEach: (cb: (player: Record<string, unknown>, id: string) => void) => void };
    const wallsList = state.walls as Array<Record<string, unknown>>;
    const players: HudSnapshot["players"] = [];
    playersMap?.forEach((player, id) => {
      players.push({
        id,
        name: String(player.name ?? ""),
        x: Number(player.x ?? 0),
        y: Number(player.y ?? 0),
        direction: Number(player.direction ?? 0),
        health: Number(player.health ?? 0),
        alive: Boolean(player.alive),
        colorIndex: Number(player.colorIndex ?? 0),
        ready: Boolean(player.ready),
        connected: Boolean(player.connected),
        kills: Number(player.kills ?? 0),
        lastInputSequence: Number(player.lastInputSequence ?? 0),
      });
    });

    const walls: HudSnapshot["walls"] = [];
    wallsList?.forEach?.((wall) => {
      walls.push({
        id: String(wall.id ?? ""),
        orientation: wall.orientation === "h" ? "h" : "v",
        line: Number(wall.line ?? 0),
        slot: Number(wall.slot ?? 0),
        state: String(wall.state ?? "CLOSED"),
        occupancy: Number(wall.occupancy ?? 1),
        transitionStartTime: Number(wall.transitionStartTime ?? 0),
        durationMs: Number(wall.durationMs ?? 0),
      });
    });

    return {
      phase: String(state.phase ?? "LOBBY"),
      roomCode: String(state.roomCode ?? this.room?.roomId ?? ""),
      mazeSeed: Number(state.mazeSeed ?? 0),
      mazeRevision: Number(state.mazeRevision ?? 0),
      serverTime: Number(state.serverTime ?? 0),
      countdownEndsAt: Number(state.countdownEndsAt ?? 0),
      matchEndsAt: Number(state.matchEndsAt ?? 0),
      winnerId: String(state.winnerId ?? ""),
      draw: Boolean(state.draw),
      resultReason: String(state.resultReason ?? ""),
      players,
      walls,
    };
  }

  async leave(): Promise<void> {
    await this.room?.leave();
    this.room = null;
    sessionStorage.removeItem("maze-reconnect");
  }

  private persistToken(): void {
    if (this.room?.reconnectionToken) {
      sessionStorage.setItem("maze-reconnect", this.room.reconnectionToken);
    }
  }
}
