import { Room, type Client } from "colyseus";
import { ClientMessage, GAME_CONFIG, ServerMessage } from "@maze/shared";
import { stepSimulation } from "../game/loop/GameLoop";
import { createRuntime } from "../game/match/MatchLifecycle";
import { evaluateWinCondition } from "../game/match/WinCondition";
import type { GameRuntime, SimulationEvent } from "../game/state/GameState";
import { handleAttack, handlePlayerInput, handleReady, handleRematch } from "../networking/MessageHandler";
import {
  addPlayerToRuntime,
  markDisconnected,
  markReconnected,
  removeOrEliminate,
  syncSchema,
} from "./RoomLifecycle";
import { MazeRoomState } from "./schema";

export class GameRoom extends Room<{ state: MazeRoomState }> {
  maxClients = GAME_CONFIG.maxPlayers;
  state = new MazeRoomState();
  patchRate = GAME_CONFIG.patchRateMs;
  private runtime: GameRuntime = createRuntime();

  messages = {
    [ClientMessage.PLAYER_INPUT]: (client: Client, payload: unknown) => {
      handlePlayerInput(this.runtime, client.sessionId, payload);
    },
    [ClientMessage.ATTACK_INPUT]: (client: Client, payload: unknown) => {
      this.emitEvents(handleAttack(this.runtime, client.sessionId, payload));
    },
    [ClientMessage.READY]: (client: Client, payload: unknown) => {
      const startedCountdown = handleReady(this.runtime, client.sessionId, payload, this.runtime.now);
      if (startedCountdown) {
        this.broadcast(ServerMessage.MATCH_COUNTDOWN, { endsAt: this.runtime.countdownEndsAt });
      }
    },
    [ClientMessage.REMATCH]: (client: Client) => {
      const restarted = handleRematch(this.runtime, client.sessionId);
      if (restarted) {
        this.unlock();
        this.broadcast(ServerMessage.MATCH_COUNTDOWN, { endsAt: this.runtime.countdownEndsAt });
      }
    },
  };

  onCreate(): void {
    this.runtime = createRuntime();
    this.setMetadata({ code: this.roomId });
    this.setFixedTimestep(() => {
      const previousPhase = this.runtime.phase;
      const events = stepSimulation(this.runtime, 1 / GAME_CONFIG.tickRate, this.roomId);
      if (previousPhase === "COUNTDOWN" && this.runtime.phase === "PLAYING") {
        this.lock();
        this.broadcast(ServerMessage.MATCH_STARTED, { seed: this.runtime.mazeState.maze.seed });
      }
      this.emitEvents(events);
      syncSchema(this.runtime, this.state, this.roomId);
    }, GAME_CONFIG.tickRate);
    syncSchema(this.runtime, this.state, this.roomId);
  }

  onJoin(client: Client, options: { name?: string } = {}): void {
    if (this.runtime.phase !== "LOBBY" && this.runtime.phase !== "GAME_OVER") {
      throw new Error("Match already started");
    }
    addPlayerToRuntime(this.runtime, client.sessionId, options.name);
    syncSchema(this.runtime, this.state, this.roomId);
  }

  onDrop(client: Client): void {
    markDisconnected(this.runtime, client.sessionId);
    this.allowReconnection(client, GAME_CONFIG.reconnectSeconds);
  }

  onReconnect(client: Client): void {
    markReconnected(this.runtime, client.sessionId);
  }

  onLeave(client: Client): void {
    const { eliminated } = removeOrEliminate(this.runtime, client.sessionId);
    if (eliminated) {
      this.broadcast(ServerMessage.PLAYER_ELIMINATED, {
        playerId: client.sessionId,
        killerId: null,
        cause: "disconnect",
      });
      const result = evaluateWinCondition(
        [...this.runtime.players.values()],
        this.runtime.startingPlayerCount,
        false,
      );
      if (result && !this.runtime.winnerDeclared) {
        this.runtime.winnerDeclared = true;
        this.runtime.result = result;
        this.runtime.phase = "GAME_OVER";
        this.broadcast(ServerMessage.MATCH_OVER, result);
      }
    }
    syncSchema(this.runtime, this.state, this.roomId);
  }

  private emitEvents(events: SimulationEvent[]): void {
    for (const event of events) {
      if (event.type === "WALL_WARNING") {
        this.broadcast(ServerMessage.WALL_WARNING, event);
      } else if (event.type === "WALL_UPDATED") {
        this.broadcast(ServerMessage.WALL_UPDATED, event);
      } else if (event.type === "PLAYER_DAMAGED") {
        this.broadcast(ServerMessage.PLAYER_DAMAGED, event);
      } else if (event.type === "PLAYER_ELIMINATED") {
        this.broadcast(ServerMessage.PLAYER_ELIMINATED, event);
      } else if (event.type === "MATCH_OVER") {
        this.unlock();
        this.broadcast(ServerMessage.MATCH_OVER, event.result);
      }
    }
  }
}
